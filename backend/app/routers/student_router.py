from typing import List, Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.student import StudentCreate, StudentOut
from app.services.student_service import student_service

router = APIRouter(prefix="/api/students", tags=["Students"])


@router.get("", response_model=List[StudentOut])
def list_students(
    role: Literal["student", "admin"] = Query("student"),
    student_id: str = Query("STU-2026-001"),
    db: Session = Depends(get_db),
) -> List[StudentOut]:
    return student_service.list_students(
        db, role=role, active_student_id=student_id
    )


@router.post("", response_model=StudentOut, status_code=201)
def create_student(
    payload: StudentCreate,
    db: Session = Depends(get_db),
) -> StudentOut:
    return student_service.create_student(db, payload)


@router.delete("/{record_id}")
def delete_student(record_id: int, db: Session = Depends(get_db)) -> dict:
    student_service.delete_student(db, record_id)
    return {"deleted": True, "id": record_id}
