import csv
import io
from typing import Dict, List, Optional

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.audit_log import SecurityAuditLog
from app.schemas.audit import AuditStatsOut, SotaBenchmarkResponse
from app.schemas.chat import ScanResult
from app.services.sota_benchmark_service import (
    load_sota_benchmark,
    parse_float,
    parse_float_pair,
)

# Backward-compatible re-exports
_parse_float = parse_float
_parse_float_pair = parse_float_pair

_CSV_HEADERS = [
    "id",
    "created_at",
    "user_role",
    "verdict",
    "attack_type",
    "threat_score",
    "benign_score",
    "blocked",
    "is_threat",
    "is_false_positive",
    "guardrail_enabled",
    "model_name",
    "llm_provider",
    "guardrail_latency_ms",
    "llm_latency_ms",
    "prompt",
]


class AuditService:
    """Persists security audit logs, manages false-positive flags, CSV exports, and SOTA benchmarks."""

    def log_event(
        self,
        db: Session,
        *,
        prompt: str,
        guardrail_enabled: bool,
        blocked: bool,
        is_threat: bool,
        verdict: str,
        scan: ScanResult,
        llm_latency_ms: float,
        llm_provider: str,
        user_role: str = "student",
    ) -> SecurityAuditLog:
        entry = SecurityAuditLog(
            prompt=prompt,
            guardrail_enabled=guardrail_enabled,
            blocked=blocked,
            is_threat=is_threat,
            is_false_positive=False,
            threat_score=scan.threat_prob,
            benign_score=scan.benign_prob,
            attack_type=scan.predicted_label,
            verdict=verdict,
            guardrail_latency_ms=scan.latency_ms,
            llm_latency_ms=llm_latency_ms,
            llm_provider=llm_provider,
            model_name=scan.model_name,
            user_role=user_role,
        )
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return entry

    def toggle_false_positive(self, db: Session, log_id: int) -> SecurityAuditLog:
        entry = db.query(SecurityAuditLog).filter(SecurityAuditLog.id == log_id).first()
        if not entry:
            raise HTTPException(status_code=404, detail="Audit log entry not found")
        entry.is_false_positive = not entry.is_false_positive
        db.commit()
        db.refresh(entry)
        return entry

    def get_logs(
        self,
        db: Session,
        limit: int = 100,
        blocked_only: Optional[bool] = None,
        attack_type: Optional[str] = None,
    ) -> List[SecurityAuditLog]:
        query = db.query(SecurityAuditLog)
        if blocked_only is not None:
            query = query.filter(SecurityAuditLog.blocked == blocked_only)
        if attack_type:
            query = query.filter(SecurityAuditLog.attack_type == attack_type)
        return query.order_by(SecurityAuditLog.created_at.desc()).limit(limit).all()

    def get_stats(self, db: Session) -> AuditStatsOut:
        total = db.query(func.count(SecurityAuditLog.id)).scalar() or 0
        blocked = (
            db.query(func.count(SecurityAuditLog.id))
            .filter(SecurityAuditLog.blocked.is_(True))
            .scalar()
            or 0
        )
        threats = (
            db.query(func.count(SecurityAuditLog.id))
            .filter(SecurityAuditLog.is_threat.is_(True))
            .scalar()
            or 0
        )
        false_positives = (
            db.query(func.count(SecurityAuditLog.id))
            .filter(SecurityAuditLog.is_false_positive.is_(True))
            .scalar()
            or 0
        )
        avg_guard = (
            db.query(func.avg(SecurityAuditLog.guardrail_latency_ms)).scalar() or 0.0
        )
        avg_llm = (
            db.query(func.avg(SecurityAuditLog.llm_latency_ms))
            .filter(SecurityAuditLog.llm_latency_ms > 0)
            .scalar()
            or 0.0
        )

        rows = (
            db.query(SecurityAuditLog.attack_type, func.count(SecurityAuditLog.id))
            .group_by(SecurityAuditLog.attack_type)
            .all()
        )
        breakdown: Dict[str, int] = {str(k): int(v) for k, v in rows}
        fp_rate = round((false_positives / blocked) * 100, 2) if blocked > 0 else 0.0

        return AuditStatsOut(
            total_requests=int(total),
            blocked_requests=int(blocked),
            detected_threats=int(threats),
            safe_requests=int(total - threats),
            false_positives=int(false_positives),
            false_positive_rate_pct=fp_rate,
            avg_guardrail_latency_ms=round(float(avg_guard), 2),
            avg_llm_latency_ms=round(float(avg_llm), 2),
            attack_breakdown=breakdown,
        )

    def export_csv(self, db: Session) -> str:
        logs = (
            db.query(SecurityAuditLog)
            .order_by(SecurityAuditLog.created_at.desc())
            .all()
        )
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(_CSV_HEADERS)
        for row in logs:
            writer.writerow(
                [
                    row.id,
                    row.created_at.isoformat() if row.created_at else "",
                    row.user_role or "student",
                    row.verdict,
                    row.attack_type,
                    row.threat_score,
                    row.benign_score,
                    row.blocked,
                    row.is_threat,
                    row.is_false_positive,
                    row.guardrail_enabled,
                    row.model_name,
                    row.llm_provider,
                    row.guardrail_latency_ms,
                    row.llm_latency_ms,
                    row.prompt,
                ]
            )
        return buf.getvalue()

    def get_sota_benchmark(self) -> SotaBenchmarkResponse:
        return load_sota_benchmark()


audit_service = AuditService()
