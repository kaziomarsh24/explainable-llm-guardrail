from typing import Dict, List

from app.core.config import settings


def build_seed_documents() -> List[Dict[str, str]]:
    """Build initial public and confidential RAG documents for demo seeding."""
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
