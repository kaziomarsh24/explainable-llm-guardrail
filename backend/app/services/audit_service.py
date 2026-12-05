import csv
import io
from pathlib import Path
from typing import Dict, List, Optional

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.audit_log import SecurityAuditLog
from app.schemas.audit import AuditStatsOut, BenchmarkEntry, SotaBenchmarkResponse
from app.schemas.chat import ScanResult


def _parse_float(val: str | None) -> float | None:
    if not val or val.strip() in ("-", ""):
        return None
    # Handle "94.50% / 94.40%" or "0.4 / 0.50" by taking first value cleanly
    part = val.split("/")[0].replace("%", "").strip()
    try:
        return round(float(part), 2)
    except ValueError:
        return None


def _parse_float_pair(val: str | None, prefer_second: bool = False) -> float | None:
    if not val or val.strip() in ("-", ""):
        return None
    parts = val.split("/")
    target = parts[1] if prefer_second and len(parts) > 1 else parts[0]
    target = target.replace("%", "").strip()
    try:
        return round(float(target), 2)
    except ValueError:
        return None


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
        return (
            query.order_by(SecurityAuditLog.created_at.desc()).limit(limit).all()
        )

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
        writer.writerow(
            [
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
        )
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
        bench_dir = Path(settings.SOTA_BENCHMARK_DIR)
        files = [
            bench_dir / "ood_overfitting_results.csv",
            bench_dir / "sota_protectai_v2_ood.csv",
        ]
        slabs: List[BenchmarkEntry] = []
        notinject: List[BenchmarkEntry] = []
        gandalf: List[BenchmarkEntry] = []

        for csv_path in files:
            if not csv_path.exists():
                continue
            with csv_path.open("r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    dataset = row.get("dataset", "")
                    thresh_type = row.get("threshold_type", "")
                    model = row.get("model", "")

                    if "S-Labs" in dataset:
                        # For our models, prefer val_thresh row; ProtectAI has 0.50
                        if model != "ProtectAI-DeBERTa-v3-v2" and thresh_type != "val_thresh":
                            continue
                        slabs.append(
                            BenchmarkEntry(
                                model=model,
                                dataset=dataset,
                                threshold_type=thresh_type,
                                accuracy=_parse_float(row.get("accuracy")) or 0.0,
                                f1=_parse_float(row.get("f1")),
                                precision=_parse_float(row.get("precision")),
                                recall=_parse_float(row.get("recall")),
                                auroc=_parse_float(row.get("auroc")),
                                fpr_pct=_parse_float(row.get("fpr_pct")),
                                fnr_pct=_parse_float(row.get("fnr_pct")),
                            )
                        )
                    elif "notinject" in dataset.lower():
                        # Use 0.50 threshold comparison (second number in "val_thresh / 0.50" pair)
                        notinject.append(
                            BenchmarkEntry(
                                model=model,
                                dataset=dataset,
                                threshold_type="0.50",
                                accuracy=_parse_float_pair(row.get("accuracy"), prefer_second=True) or 0.0,
                                fpr_pct=_parse_float_pair(row.get("fpr_pct"), prefer_second=True),
                            )
                        )
                    elif "gandalf" in dataset.lower():
                        gandalf.append(
                            BenchmarkEntry(
                                model=model,
                                dataset=dataset,
                                threshold_type="val_thresh",
                                accuracy=_parse_float_pair(row.get("accuracy"), prefer_second=False) or 0.0,
                                recall=_parse_float_pair(row.get("recall"), prefer_second=False),
                                fnr_pct=_parse_float_pair(row.get("fnr_pct"), prefer_second=False),
                            )
                        )

        return SotaBenchmarkResponse(
            slabs_comparison=slabs,
            notinject_comparison=notinject,
            gandalf_comparison=gandalf,
        )


audit_service = AuditService()
