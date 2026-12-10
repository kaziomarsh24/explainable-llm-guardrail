import time
from typing import Dict, List, Optional

import torch

from app.core.config import settings
from app.schemas.chat import ScanResult, TokenAttribution
from app.services.guardrail_loader import LoadedModel
from app.services.guardrail_xai import compute_token_attributions


def _find_benign_index(labels: List[str]) -> int:
    lower_labels = [lbl.lower() for lbl in labels]
    if "benign" in lower_labels:
        return lower_labels.index("benign")
    if "safe" in lower_labels:
        return lower_labels.index("safe")
    return 0


def run_single_model(
    bundle: LoadedModel,
    text: str,
    device: torch.device,
    model_mode: str,
    with_xai: bool = True,
    cascaded_escalated: bool = False,
    escalation_detail: Optional[str] = None,
    extra_latency_ms: float = 0.0,
) -> ScanResult:
    """Run forward classification and optional Gradient x Input XAI on a loaded model."""
    t0 = time.perf_counter()
    enc = bundle.tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=settings.GUARDRAIL_MAX_LENGTH,
    )
    enc = {k: v.to(device) for k, v in enc.items()}

    with torch.no_grad():
        logits = bundle.classifier(**enc).logits
        probs = torch.softmax(logits.float(), dim=-1)[0].cpu().tolist()

    benign_idx = _find_benign_index(bundle.labels)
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
        attributions = compute_token_attributions(
            bundle, text, benign_idx=benign_idx, attack_idx=top_attack_idx, device=device
        )

    latency_ms = round((time.perf_counter() - t0) * 1000 + extra_latency_ms, 2)
    return ScanResult(
        benign_prob=round(benign_prob, 6),
        threat_prob=round(threat_prob, 6),
        predicted_label=predicted_label,
        class_probabilities=class_probs,
        latency_ms=latency_ms,
        device=str(device),
        model_name=bundle.name,
        model_mode=model_mode,
        cascaded_escalated=cascaded_escalated,
        escalation_detail=escalation_detail,
        token_attributions=attributions,
    )
