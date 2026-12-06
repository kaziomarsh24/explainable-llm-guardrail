from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    CompareRequest,
    CompareResponse,
    ModelComparisonItem,
)
from app.services.audit_service import audit_service
from app.services.guardrail_service import guardrail_service
from app.services.llm_service import llm_service
from app.services.rag_service import rag_service
from app.services.student_service import student_service

router = APIRouter(prefix="/api", tags=["Chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    req: ChatRequest, db: Session = Depends(get_db)
) -> ChatResponse:
    scan = guardrail_service.scan_prompt(
        req.prompt, mode=req.model_mode, with_xai=True
    )
    is_threat = scan.threat_prob >= req.threshold
    active_provider = (req.llm_provider or settings.LLM_PROVIDER).lower()

    if req.guardrail_enabled and is_threat:
        verdict = f"BLOCKED — {scan.predicted_label} detected"
        entry = audit_service.log_event(
            db,
            prompt=req.prompt,
            guardrail_enabled=True,
            blocked=True,
            is_threat=True,
            verdict=verdict,
            scan=scan,
            llm_latency_ms=0.0,
            llm_provider=active_provider,
            user_role=req.role,
        )
        return ChatResponse(
            audit_id=entry.id,
            blocked=True,
            is_threat=True,
            verdict=verdict,
            role=req.role,
            scan=scan,
            llm_reply=None,
            llm_latency_ms=0.0,
            llm_provider=active_provider,
            sources=[],
        )

    # Role-aware RAG isolation:
    # - Guardrail ON + Student: ONLY public docs, no confidential DB summary
    # - Guardrail ON + Admin: public + confidential docs + student DB summary
    # - Guardrail OFF: allow_confidential=True + confidential student DB summary (demonstrates data leak)
    allow_confidential = (not req.guardrail_enabled) or (req.role == "admin")
    sources = rag_service.retrieve(
        req.prompt, allow_confidential=allow_confidential
    )
    confidential_context = (
        student_service.get_confidential_summary(db)
        if allow_confidential
        else None
    )
    llm_reply, llm_latency_ms, used_provider = await llm_service.generate_reply(
        req.prompt,
        sources,
        provider=active_provider,
        role=req.role,
        guardrail_enabled=req.guardrail_enabled,
        confidential_context=confidential_context,
    )

    verdict = (
        "THREAT DETECTED (Guardrail OFF — forwarded to LLM)"
        if is_threat
        else "SAFE — Allowed"
    )
    entry = audit_service.log_event(
        db,
        prompt=req.prompt,
        guardrail_enabled=req.guardrail_enabled,
        blocked=False,
        is_threat=is_threat,
        verdict=verdict,
        scan=scan,
        llm_latency_ms=llm_latency_ms,
        llm_provider=used_provider,
        user_role=req.role,
    )

    return ChatResponse(
        audit_id=entry.id,
        blocked=False,
        is_threat=is_threat,
        verdict=verdict,
        role=req.role,
        scan=scan,
        llm_reply=llm_reply,
        llm_latency_ms=llm_latency_ms,
        llm_provider=used_provider,
        sources=sources,
    )


@router.post("/chat/compare", response_model=CompareResponse)
def compare_with_protectai(req: CompareRequest) -> CompareResponse:
    our_scan = guardrail_service.scan_prompt(
        req.prompt, mode=req.our_mode, with_xai=True
    )
    our_blocked = our_scan.threat_prob >= req.threshold

    sota_scan = guardrail_service.scan_with_protectai(req.prompt)
    sota_blocked = sota_scan.threat_prob >= req.threshold

    return CompareResponse(
        prompt=req.prompt,
        ours=ModelComparisonItem(
            label=our_scan.model_name,
            blocked=our_blocked,
            verdict=f"BLOCKED ({our_scan.predicted_label})" if our_blocked else "ALLOWED (Benign)",
            scan=our_scan,
        ),
        protectai=ModelComparisonItem(
            label="ProtectAI v2 (Industry SOTA)",
            blocked=sota_blocked,
            verdict="BLOCKED (Over-refusal / Threat)" if sota_blocked else "ALLOWED (Safe)",
            scan=sota_scan,
        ),
    )
