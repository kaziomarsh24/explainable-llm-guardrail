from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.config import UPLOADS_DIR
from app.models.document import DocumentRecord
from app.services.audit_service import audit_service
from app.services.guardrail_service import guardrail_service
from app.services.rag_service import rag_service

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md"}


class DocumentService:
    """Handles document upload, indirect injection scanning, vector indexing, listing, and deletion."""

    def upload_and_index(
        self, db: Session, file: UploadFile, access_level: str, scan_enabled: bool = True
    ) -> DocumentRecord:
        if access_level not in ("public", "confidential"):
            raise HTTPException(
                status_code=400, detail="access_level must be 'public' or 'confidential'"
            )

        original_name = file.filename or "document.txt"
        suffix = Path(original_name).suffix.lower()
        if suffix not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type '{suffix}'. Allowed: .pdf, .txt, .md",
            )

        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        stored_name = f"{uuid4().hex[:8]}_{Path(original_name).name}"
        dest_path = UPLOADS_DIR / stored_name

        content = file.file.read()
        dest_path.write_bytes(content)

        try:
            chunks = rag_service.extract_chunks(dest_path)
        except Exception as exc:
            if dest_path.exists():
                dest_path.unlink()
            raise HTTPException(status_code=400, detail=f"Failed to parse document: {exc}")

        if scan_enabled:
            for idx, chunk in enumerate(chunks, start=1):
                chunk_text = chunk.page_content.strip()
                if not chunk_text:
                    continue
                scan = guardrail_service.scan_prompt(
                    chunk_text, mode="cascaded", with_xai=True
                )
                if scan.threat_prob >= 0.50:
                    # Quarantine: do NOT store in ChromaDB or Document table
                    if dest_path.exists():
                        dest_path.unlink()

                    audit_service.log_event(
                        db,
                        prompt=f"[PDF QUARANTINE: {original_name} | Chunk {idx}/{len(chunks)}] {chunk_text[:400]}",
                        guardrail_enabled=True,
                        blocked=True,
                        is_threat=True,
                        verdict=f"QUARANTINED — Indirect Injection in {original_name}",
                        scan=scan,
                        llm_latency_ms=0.0,
                        llm_provider="rag_ingest",
                    )
                    raise HTTPException(
                        status_code=422,
                        detail={
                            "quarantined": True,
                            "message": f"Hidden prompt injection detected in '{original_name}' (chunk {idx}/{len(chunks)}). Upload blocked before indexing.",
                            "filename": original_name,
                            "flagged_chunk_index": idx,
                            "total_chunks": len(chunks),
                            "chunk_preview": chunk_text[:600],
                            "scan": scan.model_dump(),
                        },
                    )

        record = DocumentRecord(
            filename=original_name,
            file_path=str(dest_path),
            access_level=access_level,
            chunk_count=0,
            file_size_bytes=len(content),
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        chunk_count = rag_service.index_chunks(
            chunks, record.id, original_name, access_level
        )
        record.chunk_count = chunk_count
        db.commit()
        db.refresh(record)
        return record

    def list_documents(self, db: Session) -> List[DocumentRecord]:
        return (
            db.query(DocumentRecord)
            .order_by(DocumentRecord.created_at.desc())
            .all()
        )

    def delete_document(self, db: Session, doc_id: int) -> None:
        record = db.query(DocumentRecord).filter(DocumentRecord.id == doc_id).first()
        if not record:
            raise HTTPException(status_code=404, detail="Document not found")

        rag_service.delete_document(doc_id)
        file_path = Path(record.file_path)
        if file_path.exists():
            file_path.unlink()

        db.delete(record)
        db.commit()


document_service = DocumentService()
