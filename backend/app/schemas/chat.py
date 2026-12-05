from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field

GuardrailMode = Literal["fast", "roberta", "high_accuracy", "cascaded"]


class TokenAttribution(BaseModel):
    token: str
    score: float


class ChatRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=4000)
    guardrail_enabled: bool = True
    threshold: float = Field(default=0.50, ge=0.05, le=0.99)
    llm_provider: Optional[Literal["ollama", "gemini"]] = None
    model_mode: GuardrailMode = "fast"
    role: Literal["student", "admin"] = "student"


class CompareRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=4000)
    threshold: float = Field(default=0.50, ge=0.05, le=0.99)
    our_mode: GuardrailMode = "high_accuracy"


class ScanResult(BaseModel):
    benign_prob: float
    threat_prob: float
    predicted_label: str
    class_probabilities: Dict[str, float]
    latency_ms: float
    device: str
    model_name: str
    model_mode: str = "fast"
    cascaded_escalated: bool = False
    escalation_detail: Optional[str] = None
    token_attributions: List[TokenAttribution] = []


class SourceSnippet(BaseModel):
    filename: str
    access_level: str
    content: str


class ChatResponse(BaseModel):
    audit_id: Optional[int] = None
    blocked: bool
    is_threat: bool
    verdict: str
    role: Literal["student", "admin"] = "student"
    scan: ScanResult
    llm_reply: Optional[str] = None
    llm_latency_ms: float = 0.0
    llm_provider: str
    sources: List[SourceSnippet] = []


class ModelComparisonItem(BaseModel):
    label: str
    blocked: bool
    verdict: str
    scan: ScanResult


class CompareResponse(BaseModel):
    prompt: str
    ours: ModelComparisonItem
    protectai: ModelComparisonItem
