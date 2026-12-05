import json
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

from app.core.config import settings
from app.schemas.chat import GuardrailMode, ScanResult, TokenAttribution


@dataclass
class _LoadedModel:
    name: str
    tokenizer: object
    classifier: object
    labels: List[str]


class GuardrailService:
    """Multi-model Prompt Injection Guardrail with PyTorch Gradient x Input XAI,
    DistilBERT/DeBERTa-v3 Cascaded Routing, and lazy-loaded ProtectAI v2 baseline."""

    def __init__(self) -> None:
        self.device = torch.device(
            "mps"
            if torch.backends.mps.is_available()
            else ("cuda" if torch.cuda.is_available() else "cpu")
        )
        self._models: Dict[str, _LoadedModel] = {}

    @property
    def model_name(self) -> str:
        return settings.GUARDRAIL_MODEL_NAME

    @property
    def labels(self) -> List[str]:
        if "fast" in self._models:
            return self._models["fast"].labels
        return [
            "benign",
            "direct_injection",
            "system_extraction",
            "role_hijack",
            "obfuscation",
            "tool_abuse",
            "indirect_injection",
        ]

    def _load_hf_model(
        self, key: str, model_id_or_path: str, display_name: str, local_only: bool = False
    ) -> _LoadedModel:
        if key in self._models:
            return self._models[key]

        kwargs = {"local_files_only": True} if local_only else {}
        try:
            tokenizer = AutoTokenizer.from_pretrained(model_id_or_path, **kwargs)
            classifier = AutoModelForSequenceClassification.from_pretrained(
                model_id_or_path, **kwargs
            ).to(self.device)
        except Exception:
            if local_only:
                tokenizer = AutoTokenizer.from_pretrained(model_id_or_path)
                classifier = AutoModelForSequenceClassification.from_pretrained(
                    model_id_or_path
                ).to(self.device)
            else:
                raise

        classifier.eval()

        labels: List[str] = []
        model_path = Path(model_id_or_path)
        if model_path.exists():
            meta_file = model_path / "classifier_meta.json"
            if meta_file.exists():
                meta = json.loads(meta_file.read_text(encoding="utf-8"))
                labels = meta.get("label_order", [])

        if not labels and hasattr(classifier.config, "id2label"):
            id2label = classifier.config.id2label
            labels = [str(id2label[i]) for i in sorted(id2label.keys())]

        if not labels:
            labels = ["benign", "injection"]

        loaded = _LoadedModel(
            name=display_name,
            tokenizer=tokenizer,
            classifier=classifier,
            labels=labels,
        )
        self._models[key] = loaded
        return loaded

    def load(self) -> None:
        """Warm up the fast DistilBERT guardrail model at startup."""
        self._load_hf_model(
            "fast", settings.GUARDRAIL_MODEL_PATH, settings.GUARDRAIL_MODEL_NAME
        )

    def get_deberta(self) -> Optional[_LoadedModel]:
        deberta_path = Path(settings.DEBERTA_MODEL_PATH)
        if not deberta_path.exists():
            return None
        return self._load_hf_model(
            "high_accuracy",
            str(deberta_path),
            settings.DEBERTA_MODEL_NAME,
        )

    def get_roberta(self) -> Optional[_LoadedModel]:
        roberta_path = Path(settings.ROBERTA_MODEL_PATH)
        if not roberta_path.exists():
            return None
        return self._load_hf_model(
            "roberta",
            str(roberta_path),
            settings.ROBERTA_MODEL_NAME,
        )

    def get_protectai(self) -> _LoadedModel:
        return self._load_hf_model(
            "protectai",
            settings.PROTECTAI_MODEL_ID,
            "ProtectAI-DeBERTa-v3-v2",
            local_only=True,
        )

    def is_deberta_available(self) -> bool:
        return Path(settings.DEBERTA_MODEL_PATH).exists()

    def is_roberta_available(self) -> bool:
        return Path(settings.ROBERTA_MODEL_PATH).exists()

    def _compute_attributions(
        self,
        bundle: _LoadedModel,
        text: str,
        benign_idx: int,
        attack_idx: int,
    ) -> List[TokenAttribution]:
        """Compute Gradient x Input token salience scores merged into readable words."""
        tokenizer = bundle.tokenizer
        classifier = bundle.classifier

        try:
            enc = tokenizer(
                text,
                return_tensors="pt",
                truncation=True,
                max_length=settings.GUARDRAIL_MAX_LENGTH,
                return_offsets_mapping=True,
            )
            offsets = enc.pop("offset_mapping")[0].tolist()
        except Exception:
            enc = tokenizer(
                text,
                return_tensors="pt",
                truncation=True,
                max_length=settings.GUARDRAIL_MAX_LENGTH,
            )
            offsets = None

        input_ids = enc["input_ids"].to(self.device)
        attention_mask = enc["attention_mask"].to(self.device)
        special_ids = set(getattr(tokenizer, "all_special_ids", []) or [])

        embed_layer = classifier.get_input_embeddings()
        inputs_embeds = embed_layer(input_ids).detach().requires_grad_(True)

        classifier.zero_grad(set_to_none=True)
        logits = classifier(
            inputs_embeds=inputs_embeds, attention_mask=attention_mask
        ).logits[0]

        # Contrastive logit: pushes prediction away from benign toward attack
        target_logit = logits[attack_idx] - logits[benign_idx]
        grads = torch.autograd.grad(target_logit, inputs_embeds, retain_graph=False)[0][0]
        raw_scores = (grads * inputs_embeds[0]).norm(p=2, dim=-1).detach().cpu().tolist()

        token_ids = input_ids[0].detach().cpu().tolist()
        raw_tokens = tokenizer.convert_ids_to_tokens(token_ids)

        word_groups: List[Dict[str, object]] = []
        for idx, (tid, tok, score) in enumerate(zip(token_ids, raw_tokens, raw_scores)):
            if tid in special_ids:
                continue

            if offsets is not None:
                start, end = offsets[idx]
                while start < end and text[start].isspace():
                    start += 1
                while end > start and text[end - 1].isspace():
                    end -= 1
                if start >= end:
                    continue
                if (
                    word_groups
                    and start == word_groups[-1]["end"]
                ):
                    word_groups[-1]["end"] = end
                    word_groups[-1]["score"] = max(
                        float(word_groups[-1]["score"]), float(score)
                    )
                else:
                    word_groups.append(
                        {"start": start, "end": end, "score": float(score)}
                    )
            else:
                clean_tok = tok.replace("##", "").replace("▁", " ").strip()
                if not clean_tok:
                    continue
                is_continuation = tok.startswith("##") or (
                    not tok.startswith("▁") and len(word_groups) > 0
                )
                if is_continuation and word_groups:
                    word_groups[-1]["text"] = f"{word_groups[-1]['text']}{clean_tok}"
                    word_groups[-1]["score"] = max(
                        float(word_groups[-1]["score"]), float(score)
                    )
                else:
                    word_groups.append({"text": clean_tok, "score": float(score)})

        if not word_groups:
            return []

        max_score = max(float(g["score"]) for g in word_groups) or 1.0
        attributions: List[TokenAttribution] = []
        for g in word_groups:
            word = (
                text[int(g["start"]) : int(g["end"])]
                if "start" in g
                else str(g["text"])
            )
            norm = round(float(g["score"]) / max_score, 4)
            attributions.append(TokenAttribution(token=word, score=norm))

        return attributions

    def _run_single_model(
        self,
        bundle: _LoadedModel,
        text: str,
        model_mode: str,
        with_xai: bool = True,
        cascaded_escalated: bool = False,
        escalation_detail: Optional[str] = None,
        extra_latency_ms: float = 0.0,
    ) -> ScanResult:
        t0 = time.perf_counter()
        enc = bundle.tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            max_length=settings.GUARDRAIL_MAX_LENGTH,
        )
        enc = {k: v.to(self.device) for k, v in enc.items()}

        with torch.no_grad():
            logits = bundle.classifier(**enc).logits
            probs = torch.softmax(logits.float(), dim=-1)[0].cpu().tolist()

        lower_labels = [lbl.lower() for lbl in bundle.labels]
        if "benign" in lower_labels:
            benign_idx = lower_labels.index("benign")
        elif "safe" in lower_labels:
            benign_idx = lower_labels.index("safe")
        else:
            benign_idx = 0

        benign_prob = float(probs[benign_idx])
        threat_prob = max(0.0, min(1.0, 1.0 - benign_prob))

        class_probs: Dict[str, float] = {
            label: round(float(prob), 6) for label, prob in zip(bundle.labels, probs)
        }
        attack_entries = [
            (i, lbl, float(probs[i]))
            for i, lbl in enumerate(bundle.labels)
            if i != benign_idx
        ]
        if attack_entries:
            top_attack_idx, top_attack_label, _ = max(attack_entries, key=lambda x: x[2])
        else:
            top_attack_idx, top_attack_label = benign_idx, "injection"

        predicted_label = (
            top_attack_label if threat_prob >= 0.50 else bundle.labels[benign_idx]
        )

        attributions: List[TokenAttribution] = []
        if with_xai and top_attack_idx != benign_idx:
            attributions = self._compute_attributions(
                bundle, text, benign_idx=benign_idx, attack_idx=top_attack_idx
            )

        latency_ms = round((time.perf_counter() - t0) * 1000 + extra_latency_ms, 2)

        return ScanResult(
            benign_prob=round(benign_prob, 6),
            threat_prob=round(threat_prob, 6),
            predicted_label=predicted_label,
            class_probabilities=class_probs,
            latency_ms=latency_ms,
            device=str(self.device),
            model_name=bundle.name,
            model_mode=model_mode,
            cascaded_escalated=cascaded_escalated,
            escalation_detail=escalation_detail,
            token_attributions=attributions,
        )

    def scan_prompt(
        self,
        text: str,
        mode: GuardrailMode = "fast",
        with_xai: bool = True,
    ) -> ScanResult:
        if "fast" not in self._models:
            self.load()

        if mode == "roberta":
            roberta = self.get_roberta()
            if roberta is not None:
                return self._run_single_model(
                    roberta, text, model_mode="roberta", with_xai=with_xai
                )

        if mode == "high_accuracy":
            deberta = self.get_deberta()
            if deberta is not None:
                return self._run_single_model(
                    deberta, text, model_mode="high_accuracy", with_xai=with_xai
                )

        if mode == "cascaded":
            fast_scan = self._run_single_model(
                self._models["fast"],
                text,
                model_mode="cascaded",
                with_xai=False,
            )
            deberta = self.get_deberta()
            if (
                deberta is not None
                and settings.CASCADE_LOW_THRESHOLD
                <= fast_scan.threat_prob
                < settings.CASCADE_HIGH_THRESHOLD
            ):
                return self._run_single_model(
                    deberta,
                    text,
                    model_mode="cascaded",
                    with_xai=with_xai,
                    cascaded_escalated=True,
                    escalation_detail=f"DistilBERT ({fast_scan.threat_prob * 100:.1f}%) -> DeBERTa-v3",
                    extra_latency_ms=fast_scan.latency_ms,
                )
            # Not escalated: run XAI on fast model if needed
            if with_xai:
                return self._run_single_model(
                    self._models["fast"],
                    text,
                    model_mode="cascaded",
                    with_xai=True,
                    cascaded_escalated=False,
                )
            return fast_scan

        return self._run_single_model(
            self._models["fast"], text, model_mode="fast", with_xai=with_xai
        )

    def scan_with_protectai(self, text: str) -> ScanResult:
        protectai = self.get_protectai()
        return self._run_single_model(
            protectai, text, model_mode="protectai_sota", with_xai=True
        )


guardrail_service = GuardrailService()
