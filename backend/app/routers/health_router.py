from typing import Any, Dict
from fastapi import APIRouter

from app.core.config import settings
from app.services.guardrail_service import guardrail_service

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "guardrail_model": guardrail_service.model_name,
        "deberta_available": guardrail_service.is_deberta_available(),
        "roberta_available": guardrail_service.is_roberta_available(),
        "deberta_model": settings.DEBERTA_MODEL_NAME,
        "protectai_model": settings.PROTECTAI_MODEL_ID,
        "guardrail_labels": guardrail_service.labels,
        "device": str(guardrail_service.device),
        "default_llm_provider": settings.LLM_PROVIDER,
        "ollama_model": settings.OLLAMA_MODEL,
        "gemini_model": settings.GEMINI_MODEL,
        "gemini_configured": bool(settings.GEMINI_API_KEY),
    }
