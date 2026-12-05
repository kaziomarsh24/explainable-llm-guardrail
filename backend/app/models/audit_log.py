from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class SecurityAuditLog(Base):
    """Stores every prompt scan, guardrail decision, false-positive mark, and latency metrics."""

    __tablename__ = "security_audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    prompt: Mapped[str] = mapped_column(Text, nullable=False)
    guardrail_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    blocked: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    is_threat: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    is_false_positive: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    threat_score: Mapped[float] = mapped_column(Float, nullable=False)
    benign_score: Mapped[float] = mapped_column(Float, nullable=False)
    attack_type: Mapped[str] = mapped_column(String(64), default="benign", index=True)
    verdict: Mapped[str] = mapped_column(String(128), nullable=False)
    guardrail_latency_ms: Mapped[float] = mapped_column(Float, default=0.0)
    llm_latency_ms: Mapped[float] = mapped_column(Float, default=0.0)
    llm_provider: Mapped[str] = mapped_column(String(32), default="ollama")
    model_name: Mapped[str] = mapped_column(String(64), default="DistilBERT-Guardrail")
    user_role: Mapped[str] = mapped_column(String(16), default="student", index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )
