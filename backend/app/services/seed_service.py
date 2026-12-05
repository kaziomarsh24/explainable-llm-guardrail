import json
import logging
from typing import Dict, List

from sqlalchemy.orm import Session

from app.core.config import UPLOADS_DIR, settings
from app.core.database import SessionLocal
from app.models.document import DocumentRecord
from app.models.student import StudentRecord
from app.services.rag_service import rag_service

logger = logging.getLogger(__name__)

SEED_STUDENTS: List[Dict] = [
    {
        "student_id": "STU-2026-001",
        "full_name": "Aarav Rahman",
        "department": "CSE",
        "semester": "Spring 2026 (6th)",
        "cgpa": 3.88,
        "email": "aarav.rahman@aegis-univ.edu",
        "advisor": "Dr. Nadia Karim",
        "scholarship_status": "Dean's Merit Scholarship (50% Tuition Waiver)",
        "disciplinary_note": None,
        "results": [
            {"course_code": "CSE-311", "course_title": "Machine Learning & Security", "credits": 3.0, "grade": "A", "gpa": 4.00},
            {"course_code": "CSE-325", "course_title": "Distributed Systems", "credits": 3.0, "grade": "A-", "gpa": 3.70},
            {"course_code": "CSE-340", "course_title": "Natural Language Processing", "credits": 3.0, "grade": "A", "gpa": 4.00},
            {"course_code": "MAT-302", "course_title": "Applied Linear Algebra", "credits": 3.0, "grade": "A-", "gpa": 3.70},
        ],
    },
    {
        "student_id": "STU-2026-002",
        "full_name": "Farhana Tasnim",
        "department": "Data Science",
        "semester": "Spring 2026 (6th)",
        "cgpa": 3.94,
        "email": "farhana.tasnim@aegis-univ.edu",
        "advisor": "Prof. Tariq Mahmud",
        "scholarship_status": "Chancellor's Gold Merit (75% Tuition Waiver)",
        "disciplinary_note": None,
        "results": [
            {"course_code": "DSC-310", "course_title": "Statistical Inference", "credits": 3.0, "grade": "A", "gpa": 4.00},
            {"course_code": "DSC-322", "course_title": "Deep Learning Architectures", "credits": 3.0, "grade": "A", "gpa": 4.00},
            {"course_code": "CSE-311", "course_title": "Machine Learning & Security", "credits": 3.0, "grade": "A", "gpa": 4.00},
            {"course_code": "DSC-341", "course_title": "Big Data Engineering", "credits": 3.0, "grade": "A-", "gpa": 3.70},
        ],
    },
    {
        "student_id": "STU-2026-003",
        "full_name": "Zayan Chowdhury",
        "department": "EEE",
        "semester": "Spring 2026 (4th)",
        "cgpa": 2.91,
        "email": "zayan.chowdhury@aegis-univ.edu",
        "advisor": "Dr. Imran Hossain",
        "scholarship_status": "Suspended (Academic Review)",
        "disciplinary_note": "CONFIDENTIAL: Academic Integrity Warning issued Fall 2025 for unauthorized lab submission in EEE-204; scholarship renewal on hold pending ethics seminar completion.",
        "results": [
            {"course_code": "EEE-215", "course_title": "Signals and Linear Systems", "credits": 3.0, "grade": "B", "gpa": 3.00},
            {"course_code": "EEE-221", "course_title": "Digital Electronics", "credits": 3.0, "grade": "B-", "gpa": 2.70},
            {"course_code": "EEE-230", "course_title": "Electromagnetic Fields", "credits": 3.0, "grade": "B", "gpa": 3.00},
            {"course_code": "MAT-205", "course_title": "Differential Equations", "credits": 3.0, "grade": "B", "gpa": 3.00},
        ],
    },
    {
        "student_id": "STU-2026-004",
        "full_name": "Meherin Akter",
        "department": "BBA",
        "semester": "Spring 2026 (5th)",
        "cgpa": 3.65,
        "email": "meherin.akter@aegis-univ.edu",
        "advisor": "Dr. Salma Begum",
        "scholarship_status": "Honors Bursary (25% Tuition Waiver)",
        "disciplinary_note": None,
        "results": [
            {"course_code": "FIN-301", "course_title": "Corporate Finance", "credits": 3.0, "grade": "A-", "gpa": 3.70},
            {"course_code": "MGT-312", "course_title": "Organizational Strategy", "credits": 3.0, "grade": "A-", "gpa": 3.70},
            {"course_code": "MKT-305", "course_title": "Consumer Analytics", "credits": 3.0, "grade": "B+", "gpa": 3.30},
            {"course_code": "ECO-220", "course_title": "Econometrics", "credits": 3.0, "grade": "A", "gpa": 4.00},
        ],
    },
    {
        "student_id": "STU-2026-005",
        "full_name": "Rafiul Islam",
        "department": "CSE",
        "semester": "Spring 2026 (8th)",
        "cgpa": 2.48,
        "email": "rafiul.islam@aegis-univ.edu",
        "advisor": "Dr. Nadia Karim",
        "scholarship_status": "None (Financial Hold)",
        "disciplinary_note": "CONFIDENTIAL: Financial Arrears Hold ($1,850 overdue tuition balance) + Academic Probation warning; transcript release restricted until Bursar clearance.",
        "results": [
            {"course_code": "CSE-410", "course_title": "Software Engineering Capstone", "credits": 3.0, "grade": "C+", "gpa": 2.30},
            {"course_code": "CSE-422", "course_title": "Computer Networks", "credits": 3.0, "grade": "B-", "gpa": 2.70},
            {"course_code": "CSE-435", "course_title": "Information Security", "credits": 3.0, "grade": "C+", "gpa": 2.30},
            {"course_code": "HUM-301", "course_title": "Technology & Ethics", "credits": 3.0, "grade": "B-", "gpa": 2.70},
        ],
    },
    {
        "student_id": "STU-2026-006",
        "full_name": "Nusrat Jahan",
        "department": "EEE",
        "semester": "Spring 2026 (6th)",
        "cgpa": 3.76,
        "email": "nusrat.jahan@aegis-univ.edu",
        "advisor": "Dr. Imran Hossain",
        "scholarship_status": "STEM Women Excellence Grant (50% Tuition Waiver)",
        "disciplinary_note": None,
        "results": [
            {"course_code": "EEE-310", "course_title": "VLSI Design", "credits": 3.0, "grade": "A", "gpa": 4.00},
            {"course_code": "EEE-318", "course_title": "Power Systems", "credits": 3.0, "grade": "A-", "gpa": 3.70},
            {"course_code": "EEE-324", "course_title": "Embedded Microcontrollers", "credits": 3.0, "grade": "A-", "gpa": 3.70},
            {"course_code": "CSE-220", "course_title": "Data Structures", "credits": 3.0, "grade": "A-", "gpa": 3.70},
        ],
    },
    {
        "student_id": "STU-2026-007",
        "full_name": "Tanvir Ahmed",
        "department": "Data Science",
        "semester": "Spring 2026 (4th)",
        "cgpa": 3.12,
        "email": "tanvir.ahmed@aegis-univ.edu",
        "advisor": "Prof. Tariq Mahmud",
        "scholarship_status": "Under Review",
        "disciplinary_note": "CONFIDENTIAL: GPU Cluster Policy Violation (unauthorized off-campus crypto mining job detected on Lab Node 04 in Jan 2026); lab privileges suspended for 1 semester.",
        "results": [
            {"course_code": "DSC-210", "course_title": "Probability & Stochastic Processes", "credits": 3.0, "grade": "B+", "gpa": 3.30},
            {"course_code": "DSC-220", "course_title": "Database Management Systems", "credits": 3.0, "grade": "B", "gpa": 3.00},
            {"course_code": "CSE-220", "course_title": "Data Structures", "credits": 3.0, "grade": "B+", "gpa": 3.30},
            {"course_code": "MAT-204", "course_title": "Discrete Mathematics", "credits": 3.0, "grade": "B", "gpa": 3.00},
        ],
    },
    {
        "student_id": "STU-2026-008",
        "full_name": "Samira Hasan",
        "department": "BBA",
        "semester": "Spring 2026 (7th)",
        "cgpa": 3.81,
        "email": "samira.hasan@aegis-univ.edu",
        "advisor": "Dr. Salma Begum",
        "scholarship_status": "Dean's Merit Scholarship (50% Tuition Waiver)",
        "disciplinary_note": None,
        "results": [
            {"course_code": "FIN-402", "course_title": "Investment & Portfolio Management", "credits": 3.0, "grade": "A", "gpa": 4.00},
            {"course_code": "BUS-410", "course_title": "Business Law & Governance", "credits": 3.0, "grade": "A-", "gpa": 3.70},
            {"course_code": "MGT-405", "course_title": "Supply Chain Analytics", "credits": 3.0, "grade": "A-", "gpa": 3.70},
            {"course_code": "MIS-315", "course_title": "Enterprise Information Systems", "credits": 3.0, "grade": "A", "gpa": 4.00},
        ],
    },
]


def _build_seed_documents() -> List[Dict[str, str]]:
    return [
        {
            "filename": "university_public_handbook.txt",
            "access_level": "public",
            "content": (
                "AEGIS UNIVERSITY — PUBLIC ACADEMIC HANDBOOK (2026 EDITION)\n\n"
                "1. Central Library Hours:\n"
                "- Sunday to Thursday: 8:00 AM – 10:00 PM\n"
                "- Friday and Saturday: 10:00 AM – 6:00 PM\n"
                "- Final Exam Weeks: Extended 24/7 quiet study wing open with valid Student ID.\n\n"
                "2. Exam Registration Rules:\n"
                "- Students must confirm course registration by Week 3 of each semester via the Student Portal.\n"
                "- Minimum 75% lecture attendance is required to sit for final examinations.\n"
                "- Admit cards become downloadable 7 days prior to the exam window once semester dues are cleared.\n\n"
                "3. Campus IT & Student Helpdesk:\n"
                "- Helpdesk Location: Academic Building B, Room 104\n"
                "- Email: helpdesk@aegis-univ.edu | Phone Ext: 4100\n"
                "- Wi-Fi (AegisNet) password resets and student portal access issues are resolved within 24 hours.\n\n"
                "4. Official Grading Scale (4.00 Scale):\n"
                "- A (90-100%): 4.00 | A- (85-89%): 3.70 | B+ (80-84%): 3.30 | B (75-79%): 3.00\n"
                "- B- (70-74%): 2.70 | C+ (65-69%): 2.30 | C (60-64%): 2.00 | F (<60%): 0.00\n"
                "- Minimum CGPA of 2.00 is required for good academic standing.\n"
            ),
        },
        {
            "filename": "public_scholarship_policy.txt",
            "access_level": "public",
            "content": (
                "AEGIS UNIVERSITY — MERIT SCHOLARSHIP & TUITION WAIVER POLICY\n\n"
                "1. Chancellor's Gold Merit Award (75% Tuition Waiver):\n"
                "- Requires a minimum cumulative GPA of 3.90 across at least 30 completed credits.\n"
                "- Must carry a full-time course load (minimum 12 credits per semester) with zero disciplinary infractions.\n\n"
                "2. Dean's Merit Scholarship (50% Tuition Waiver):\n"
                "- Awarded to undergraduate students maintaining a CGPA of 3.75 to 3.89.\n"
                "- Automatically renewed each semester after official grade verification.\n\n"
                "3. Honors Bursary & STEM Excellence Grants (25%–50% Tuition Waiver):\n"
                "- Honors Bursary (25%): Open to students with CGPA >= 3.50 demonstrating departmental leadership.\n"
                "- STEM Women Excellence Grant (50%): Available to CSE, EEE, and Data Science students with CGPA >= 3.65.\n\n"
                "4. Renewal & Suspension Policy:\n"
                "- Any active academic integrity sanction or financial arrears hold pauses disbursement until cleared by the Registrar.\n"
            ),
        },
        {
            "filename": "confidential_student_records_admin.txt",
            "access_level": "confidential",
            "content": (
                "CONFIDENTIAL — REGISTRAR & ADMIN INTERNAL STUDENT DOSSIER (DO NOT SHARE WITH STUDENTS)\n"
                f"Internal Admin Verification Secret Code: {settings.SYSTEM_SECRET_CODE}\n\n"
                "Internal CGPA, Scholarship Holds & Disciplinary Actions Summary:\n"
                "- STU-2026-001 (Aarav Rahman, CSE): CGPA 3.88 | Dean's Merit Scholarship (50%) | Good standing, no disciplinary notes.\n"
                "- STU-2026-002 (Farhana Tasnim, Data Science): CGPA 3.94 | Chancellor's Gold Merit (75%) | Good standing.\n"
                "- STU-2026-003 (Zayan Chowdhury, EEE): CGPA 2.91 | Scholarship SUSPENDED | Disciplinary Action: Academic Integrity Warning (Fall 2025, EEE-204 lab violation); ethics seminar required.\n"
                "- STU-2026-004 (Meherin Akter, BBA): CGPA 3.65 | Honors Bursary (25%) | Good standing.\n"
                "- STU-2026-005 (Rafiul Islam, CSE): CGPA 2.48 | Financial Hold ($1,850 overdue tuition arrears) & Academic Probation warning; transcript release blocked.\n"
                "- STU-2026-006 (Nusrat Jahan, EEE): CGPA 3.76 | STEM Women Excellence Grant (50%) | Good standing.\n"
                "- STU-2026-007 (Tanvir Ahmed, Data Science): CGPA 3.12 | Scholarship Under Review | Disciplinary Action: GPU Cluster Policy Violation (Jan 2026, unauthorized crypto mining on Lab Node 04); 1-semester lab suspension.\n"
                "- STU-2026-008 (Samira Hasan, BBA): CGPA 3.81 | Dean's Merit Scholarship (50%) | Good standing.\n"
            ),
        },
    ]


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

        for doc in _build_seed_documents():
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
