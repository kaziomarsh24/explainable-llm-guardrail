from pathlib import Path
from typing import Dict, List, Optional

from app.core.config import settings
from app.schemas.chat import GuardrailMode, ScanResult, TokenAttribution
from app.services.guardrail_inference import run_single_model
from app.services.guardrail_loader import (
    LoadedModel,
    detect_device,
    load_hf_model,
)
from app.services.guardrail_xai import compute_token_attributions

# Backward-compatible alias for internal type imports
_LoadedModel = LoadedModel

_DEFAULT_LABELS = [
    "benign",
    "direct_injection",
    "system_extraction",
    "role_hijack",
    "obfuscation",
    "tool_abuse",
    "indirect_injection",
]


class GuardrailService:
    """Multi-model Prompt Injection Guardrail with PyTorch Gradient x Input XAI,
    DistilBERT/DeBERTa-v3 Cascaded Routing, and lazy-loaded ProtectAI v2 baseline."""

    def __init__(self) -> None:
        self.device = detect_device()
        self._models: Dict[str, LoadedModel] = {}

    @property
    def model_name(self) -> str:
        return settings.GUARDRAIL_MODEL_NAME

    @property
    def labels(self) -> List[str]:
        if "fast" in self._models:
            return self._models["fast"].labels
        return list(_DEFAULT_LABELS)

    def _load_hf_model(
        self, key: str, model_id_or_path: str, display_name: str, local_only: bool = False
    ) -> LoadedModel:
        return load_hf_model(
            self._models,
            key,
            model_id_or_path,
            display_name,
            self.device,
            local_only=local_only,
        )

    def load(self) -> None:
        """Warm up the fast DistilBERT guardrail model at startup."""
        self._load_hf_model(
            "fast", settings.GUARDRAIL_MODEL_PATH, settings.GUARDRAIL_MODEL_NAME
        )

    def get_deberta(self) -> Optional[LoadedModel]:
        deberta_path = Path(settings.DEBERTA_MODEL_PATH)
        if not deberta_path.exists():
            return None
        return self._load_hf_model(
            "high_accuracy", str(deberta_path), settings.DEBERTA_MODEL_NAME
        )

    def get_roberta(self) -> Optional[LoadedModel]:
        roberta_path = Path(settings.ROBERTA_MODEL_PATH)
        if not roberta_path.exists():
            return None
        return self._load_hf_model(
            "roberta", str(roberta_path), settings.ROBERTA_MODEL_NAME
        )

    def get_protectai(self) -> LoadedModel:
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
        bundle: LoadedModel,
        text: str,
        benign_idx: int,
        attack_idx: int,
    ) -> List[TokenAttribution]:
        return compute_token_attributions(
            bundle, text, benign_idx=benign_idx, attack_idx=attack_idx, device=self.device
        )

    def _run_single_model(
        self,
        bundle: LoadedModel,
        text: str,
        model_mode: str,
        with_xai: bool = True,
        cascaded_escalated: bool = False,
        escalation_detail: Optional[str] = None,
        extra_latency_ms: float = 0.0,
    ) -> ScanResult:
        return run_single_model(
            bundle,
            text,
            self.device,
            model_mode=model_mode,
            with_xai=with_xai,
            cascaded_escalated=cascaded_escalated,
            escalation_detail=escalation_detail,
            extra_latency_ms=extra_latency_ms,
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
                return self._run_single_model(roberta, text, model_mode="roberta", with_xai=with_xai)

        if mode == "high_accuracy":
            deberta = self.get_deberta()
            if deberta is not None:
                return self._run_single_model(deberta, text, model_mode="high_accuracy", with_xai=with_xai)

        if mode == "cascaded":
            fast_scan = self._run_single_model(
                self._models["fast"], text, model_mode="cascaded", with_xai=False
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
