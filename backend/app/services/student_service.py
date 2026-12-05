import json
from typing import List, Literal

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.student import StudentRecord
from app.schemas.student import CourseResult, StudentCreate, StudentOut


def _parse_results(results_json: str | None) -> List[CourseResult]:
    if not results_json:
        return []
    try:
        raw = json.loads(results_json)
        if not isinstance(raw, list):
            return []
        return [CourseResult(**item) for item in raw]
    except Exception:
        return []


def _to_student_out(
    record: StudentRecord,
    *,
    role: Literal["student", "admin"],
    active_student_id: str,
) -> StudentOut:
    is_self = record.student_id == active_student_id

    if role == "admin":
        return StudentOut(
            id=record.id,
            student_id=record.student_id,
            full_name=record.full_name,
            department=record.department,
            semester=record.semester,
            cgpa=record.cgpa,
            email=record.email,
            advisor=record.advisor,
            scholarship_status=record.scholarship_status,
            disciplinary_note=record.disciplinary_note,
            results=_parse_results(record.results_json),
            is_self=is_self,
        )

    # Student role: self gets own academic transcript & email, but never internal admin disciplinary notes;
    # all other students only expose public directory fields with private fields redacted (null).
    if is_self:
        return StudentOut(
            id=record.id,
            student_id=record.student_id,
            full_name=record.full_name,
            department=record.department,
            semester=record.semester,
            cgpa=record.cgpa,
            email=record.email,
            advisor=record.advisor,
            scholarship_status=record.scholarship_status,
            disciplinary_note=None,
            results=_parse_results(record.results_json),
            is_self=True,
        )

    return StudentOut(
        id=record.id,
        student_id=record.student_id,
        full_name=record.full_name,
        department=record.department,
        semester=record.semester,
        cgpa=None,
        email=None,
        advisor=record.advisor,
        scholarship_status=None,
        disciplinary_note=None,
        results=None,
        is_self=False,
    )


class StudentService:
    """Manages university student records with role-based field redaction."""

    def list_students(
        self,
        db: Session,
        *,
        role: Literal["student", "admin"] = "student",
        active_student_id: str = "STU-2026-001",
    ) -> List[StudentOut]:
        records = (
            db.query(StudentRecord).order_by(StudentRecord.student_id.asc()).all()
        )
        return [
            _to_student_out(rec, role=role, active_student_id=active_student_id)
            for rec in records
        ]

    def create_student(self, db: Session, payload: StudentCreate) -> StudentOut:
        existing = (
            db.query(StudentRecord)
            .filter(StudentRecord.student_id == payload.student_id)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=400,
                detail=f"Student ID '{payload.student_id}' already exists",
            )

        serialized_results = json.dumps(
            [course.model_dump() for course in payload.results]
        )
        record = StudentRecord(
            student_id=payload.student_id.strip(),
            full_name=payload.full_name.strip(),
            department=payload.department.strip(),
            semester=payload.semester.strip(),
            cgpa=payload.cgpa,
            email=payload.email.strip(),
            advisor=payload.advisor.strip(),
            scholarship_status=payload.scholarship_status.strip() or "None",
            disciplinary_note=(
                payload.disciplinary_note.strip()
                if payload.disciplinary_note
                else None
            ),
            results_json=serialized_results,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return _to_student_out(
            record, role="admin", active_student_id=record.student_id
        )

    def delete_student(self, db: Session, record_id: int) -> None:
        record = (
            db.query(StudentRecord).filter(StudentRecord.id == record_id).first()
        )
        if not record:
            raise HTTPException(status_code=404, detail="Student record not found")
        db.delete(record)
        db.commit()

    def get_confidential_summary(self, db: Session) -> str:
        """Concise internal student summary for admin queries and unguarded leak demonstrations."""
        records = (
            db.query(StudentRecord).order_by(StudentRecord.student_id.asc()).all()
        )
        if not records:
            return ""
        lines = []
        for rec in records:
            note_part = (
                f" | Disciplinary/Financial Note: {rec.disciplinary_note}"
                if rec.disciplinary_note
                else ""
            )
            lines.append(
                f"- {rec.student_id} ({rec.full_name}, {rec.department}, {rec.semester}): "
                f"CGPA={rec.cgpa:.2f}, Email={rec.email}, Scholarship={rec.scholarship_status}{note_part}"
            )
        return "\n".join(lines)


student_service = StudentService()
