from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class StudentRecord(Base):
    """Stores student academic profiles, semester course results, and confidential admin notes."""

    __tablename__ = "students"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    student_id: Mapped[str] = mapped_column(
        String(32), unique=True, nullable=False, index=True
    )
    full_name: Mapped[str] = mapped_column(String(128), nullable=False)
    department: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    semester: Mapped[str] = mapped_column(String(32), nullable=False)
    cgpa: Mapped[float] = mapped_column(Float, nullable=False)
    email: Mapped[str] = mapped_column(String(128), nullable=False)
    advisor: Mapped[str] = mapped_column(String(128), nullable=False)
    scholarship_status: Mapped[str] = mapped_column(String(128), default="None")
    disciplinary_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    results_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )
