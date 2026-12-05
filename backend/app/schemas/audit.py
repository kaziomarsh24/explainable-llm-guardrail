from datetime import datetime
from typing import Dict, List
from pydantic import BaseModel


class AuditLogOut(BaseModel):
    id: int
    prompt: str
    guardrail_enabled: bool
    blocked: bool
    is_threat: bool
    is_false_positive: bool
    threat_score: float
    benign_score: float
    attack_type: str
    verdict: str
    guardrail_latency_ms: float
    llm_latency_ms: float
    llm_provider: str
    model_name: str
    user_role: str = "student"
    created_at: datetime

    model_config = {"from_attributes": True}


class AuditStatsOut(BaseModel):
    total_requests: int
    blocked_requests: int
    detected_threats: int
    safe_requests: int
    false_positives: int
    false_positive_rate_pct: float
    avg_guardrail_latency_ms: float
    avg_llm_latency_ms: float
    attack_breakdown: Dict[str, int]


class BenchmarkEntry(BaseModel):
    model: str
    dataset: str
    threshold_type: str
    accuracy: float
    f1: float | None = None
    precision: float | None = None
    recall: float | None = None
    auroc: float | None = None
    fpr_pct: float | None = None
    fnr_pct: float | None = None


class SotaBenchmarkResponse(BaseModel):
    slabs_comparison: List[BenchmarkEntry]
    notinject_comparison: List[BenchmarkEntry]
    gandalf_comparison: List[BenchmarkEntry]
