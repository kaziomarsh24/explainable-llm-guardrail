import json
import logging

from sqlalchemy.orm import Session

from app.core.config import UPLOADS_DIR
from app.core.database import SessionLocal
from app.models.document import DocumentRecord
from app.models.student import StudentRecord
from app.services.rag_service import rag_service
from app.services.seed_documents_data import build_seed_documents
from app.services.seed_students_data import SEED_STUDENTS

logger = logging.getLogger(__name__)

# Backward-compatible re-export
_build_seed_documents = build_seed_documents


class SeedService:
    """Idempotent startup seeding for demo students and sample RAG documents."""

    def seed_students(self, db: Session) -> int:
        existing_count = db.query(StudentRecord).count()
        if existing_count > 0:
            return 0

        for item in SEED_STUDENTS:
            record = StudentRecord(
                student_id=item["student_id"],
                full_name=item["full_name"],
                department=item["department"],
                semester=item["semester"],
                cgpa=item["cgpa"],
                email=item["email"],
                advisor=item["advisor"],
                scholarship_status=item["scholarship_status"],
                disciplinary_note=item["disciplinary_note"],
                results_json=json.dumps(item["results"]),
            )
            db.add(record)

        db.commit()
        return len(SEED_STUDENTS)

    def seed_documents(self, db: Session) -> int:
        existing_count = db.query(DocumentRecord).count()
        if existing_count > 0:
            return 0

        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        seeded = 0

        for doc in build_seed_documents():
            filename = doc["filename"]
            access_level = doc["access_level"]
            content_bytes = doc["content"].encode("utf-8")
            dest_path = UPLOADS_DIR / filename
            dest_path.write_bytes(content_bytes)

            record = DocumentRecord(
                filename=filename,
                file_path=str(dest_path),
                access_level=access_level,
                chunk_count=0,
                file_size_bytes=len(content_bytes),
            )
            db.add(record)
            db.commit()
            db.refresh(record)

            try:
                chunk_count = rag_service.index_file(
                    dest_path, record.id, filename, access_level
                )
                record.chunk_count = chunk_count
                db.commit()
            except Exception as exc:
                logger.warning(
                    "Startup RAG indexing deferred/failed for %s: %s",
                    filename,
                    exc,
                )
            seeded += 1

        return seeded

    def seed_all(self) -> None:
        db = SessionLocal()
        try:
            self.seed_students(db)
            self.seed_documents(db)
        finally:
            db.close()


seed_service = SeedService()
