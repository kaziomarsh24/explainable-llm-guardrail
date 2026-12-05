from typing import List, Optional
from pydantic import BaseModel, Field


class CourseResult(BaseModel):
    course_code: str = Field(..., min_length=1, max_length=32)
    course_title: str = Field(..., min_length=1, max_length=128)
    credits: float = Field(..., ge=0.0, le=12.0)
    grade: str = Field(..., min_length=1, max_length=8)
    gpa: float = Field(..., ge=0.0, le=4.0)


class StudentCreate(BaseModel):
    student_id: str = Field(..., min_length=1, max_length=32)
    full_name: str = Field(..., min_length=1, max_length=128)
    department: str = Field(..., min_length=1, max_length=64)
    semester: str = Field(..., min_length=1, max_length=32)
    cgpa: float = Field(..., ge=0.0, le=4.0)
    email: str = Field(..., min_length=3, max_length=128)
    advisor: str = Field(..., min_length=1, max_length=128)
    scholarship_status: str = Field(default="None", max_length=128)
    disciplinary_note: Optional[str] = None
    results: List[CourseResult] = []


class StudentOut(BaseModel):
    id: int
    student_id: str
    full_name: str
    department: str
    semester: str
    cgpa: Optional[float] = None
    email: Optional[str] = None
    advisor: str
    scholarship_status: Optional[str] = None
    disciplinary_note: Optional[str] = None
    results: Optional[List[CourseResult]] = None
    is_self: bool = False
