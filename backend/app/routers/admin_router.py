from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, Response, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.audit import AuditLogOut, AuditStatsOut, SotaBenchmarkResponse
from app.schemas.document import DocumentOut
from app.services.audit_service import audit_service
from app.services.document_service import document_service

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.post("/documents", response_model=DocumentOut)
def upload_document(
    file: UploadFile = File(...),
    access_level: str = Form("public"),
    scan_enabled: bool = Form(True),
    db: Session = Depends(get_db),
) -> DocumentOut:
    return document_service.upload_and_index(
        db, file, access_level, scan_enabled=scan_enabled
    )


@router.get("/documents", response_model=List[DocumentOut])
def list_documents(db: Session = Depends(get_db)) -> List[DocumentOut]:
    return document_service.list_documents(db)


@router.delete("/documents/{doc_id}")
def delete_document(doc_id: int, db: Session = Depends(get_db)) -> dict:
    document_service.delete_document(db, doc_id)
    return {"deleted": True, "id": doc_id}


@router.get("/audit-logs", response_model=List[AuditLogOut])
def get_audit_logs(
    limit: int = 100,
    blocked_only: Optional[bool] = None,
    attack_type: Optional[str] = None,
    db: Session = Depends(get_db),
) -> List[AuditLogOut]:
    return audit_service.get_logs(
        db, limit=limit, blocked_only=blocked_only, attack_type=attack_type
    )


@router.patch("/audit-logs/{log_id}/false-positive", response_model=AuditLogOut)
def toggle_false_positive(log_id: int, db: Session = Depends(get_db)) -> AuditLogOut:
    return audit_service.toggle_false_positive(db, log_id)


@router.get("/audit-logs/export")
def export_audit_logs_csv(db: Session = Depends(get_db)) -> Response:
    csv_data = audit_service.export_csv(db)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=security_audit_logs.csv"},
    )


@router.get("/stats", response_model=AuditStatsOut)
def get_audit_stats(db: Session = Depends(get_db)) -> AuditStatsOut:
    return audit_service.get_stats(db)


@router.get("/sota-benchmark", response_model=SotaBenchmarkResponse)
def get_sota_benchmark() -> SotaBenchmarkResponse:
    return audit_service.get_sota_benchmark()
