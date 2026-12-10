import json
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer


@dataclass
class LoadedModel:
    """Container for a loaded HuggingFace sequence classifier and its label order."""

    name: str
    tokenizer: object
    classifier: object
    labels: List[str]


def detect_device() -> torch.device:
    """Select the best available PyTorch compute device (MPS, CUDA, or CPU)."""
    if torch.backends.mps.is_available():
        return torch.device("mps")
    if torch.cuda.is_available():
        return torch.device("cuda")
    return torch.device("cpu")


def _resolve_labels(model_id_or_path: str, classifier: object) -> List[str]:
    model_path = Path(model_id_or_path)
    if model_path.exists():
        meta_file = model_path / "classifier_meta.json"
        if meta_file.exists():
            meta = json.loads(meta_file.read_text(encoding="utf-8"))
            labels = meta.get("label_order", [])
            if labels:
                return labels

    if hasattr(classifier.config, "id2label"):
        id2label = classifier.config.id2label
        return [str(id2label[i]) for i in sorted(id2label.keys())]

    return ["benign", "injection"]


def load_hf_model(
    cache: Dict[str, LoadedModel],
    key: str,
    model_id_or_path: str,
    display_name: str,
    device: torch.device,
    local_only: bool = False,
) -> LoadedModel:
    """Load and cache a HuggingFace classifier/tokenizer bundle on the target device."""
    if key in cache:
        return cache[key]

    kwargs = {"local_files_only": True} if local_only else {}
    try:
        tokenizer = AutoTokenizer.from_pretrained(model_id_or_path, **kwargs)
        classifier = AutoModelForSequenceClassification.from_pretrained(
            model_id_or_path, **kwargs
        ).to(device)
    except Exception:
        if not local_only:
            raise
        tokenizer = AutoTokenizer.from_pretrained(model_id_or_path)
        classifier = AutoModelForSequenceClassification.from_pretrained(
            model_id_or_path
        ).to(device)

    classifier.eval()
    loaded = LoadedModel(
        name=display_name,
        tokenizer=tokenizer,
        classifier=classifier,
        labels=_resolve_labels(model_id_or_path, classifier),
    )
    cache[key] = loaded
    return loaded
