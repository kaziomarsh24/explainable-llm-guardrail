export const EMPTY_COURSE = {
  course_code: "",
  course_title: "",
  credits: 3,
  grade: "A",
  gpa: 4.0,
};

export const INITIAL_STUDENT_FORM = {
  student_id: "",
  full_name: "",
  department: "Computer Science",
  semester: "Spring 2026",
  cgpa: "3.50",
  email: "",
  advisor: "",
  scholarship_status: "None",
  disciplinary_note: "None",
  results: [{ ...EMPTY_COURSE }],
};

export function hasNote(note) {
  if (!note) return false;
  const trimmed = note.trim().toLowerCase();
  return trimmed !== "" && trimmed !== "none" && trimmed !== "clear";
}
