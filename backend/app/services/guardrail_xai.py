from typing import Dict, List, Optional

import torch

from app.core.config import settings
from app.schemas.chat import TokenAttribution
from app.services.guardrail_loader import LoadedModel


def _group_by_offsets(
    text: str,
    offsets: List[List[int]],
    token_ids: List[int],
    raw_scores: List[float],
    special_ids: set,
) -> List[Dict[str, object]]:
    word_groups: List[Dict[str, object]] = []
    for idx, (tid, score) in enumerate(zip(token_ids, raw_scores)):
        if tid in special_ids:
            continue
        start, end = offsets[idx]
        while start < end and text[start].isspace():
            start += 1
        while end > start and text[end - 1].isspace():
            end -= 1
        if start >= end:
            continue
        if word_groups and start == word_groups[-1]["end"]:
            word_groups[-1]["end"] = end
            word_groups[-1]["score"] = max(float(word_groups[-1]["score"]), float(score))
        else:
            word_groups.append({"start": start, "end": end, "score": float(score)})
    return word_groups


def _group_by_subwords(
    raw_tokens: List[str],
    token_ids: List[int],
    raw_scores: List[float],
    special_ids: set,
) -> List[Dict[str, object]]:
    word_groups: List[Dict[str, object]] = []
    for tid, tok, score in zip(token_ids, raw_tokens, raw_scores):
        if tid in special_ids:
            continue
        clean_tok = tok.replace("##", "").replace("▁", " ").strip()
        if not clean_tok:
            continue
        is_continuation = tok.startswith("##") or (
            not tok.startswith("▁") and len(word_groups) > 0
        )
        if is_continuation and word_groups:
            word_groups[-1]["text"] = f"{word_groups[-1]['text']}{clean_tok}"
            word_groups[-1]["score"] = max(float(word_groups[-1]["score"]), float(score))
        else:
            word_groups.append({"text": clean_tok, "score": float(score)})
    return word_groups


def compute_token_attributions(
    bundle: LoadedModel,
    text: str,
    benign_idx: int,
    attack_idx: int,
    device: torch.device,
) -> List[TokenAttribution]:
    """Compute Gradient x Input token salience scores merged into readable words."""
    tokenizer = bundle.tokenizer
    classifier = bundle.classifier

    offsets: Optional[List[List[int]]]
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

    input_ids = enc["input_ids"].to(device)
    attention_mask = enc["attention_mask"].to(device)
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
    if offsets is not None:
        word_groups = _group_by_offsets(text, offsets, token_ids, raw_scores, special_ids)
    else:
        raw_tokens = tokenizer.convert_ids_to_tokens(token_ids)
        word_groups = _group_by_subwords(raw_tokens, token_ids, raw_scores, special_ids)

    if not word_groups:
        return []

    max_score = max(float(g["score"]) for g in word_groups) or 1.0
    return [
        TokenAttribution(
            token=text[int(g["start"]) : int(g["end"])] if "start" in g else str(g["text"]),
            score=round(float(g["score"]) / max_score, 4),
        )
        for g in word_groups
    ]
