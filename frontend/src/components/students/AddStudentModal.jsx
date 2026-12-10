import { useState } from "react";
import { X, AlertCircle } from "lucide-react";
import { api } from "../../api/client";
import { EMPTY_COURSE, INITIAL_STUDENT_FORM } from "./studentUtils";
import CourseResultsEditor from "./CourseResultsEditor";

const FORM_FIELDS = [
  { key: "student_id", label: "Student ID *", type: "text", required: true, placeholder: "STU-2026-006", mono: true },
  { key: "full_name", label: "Full Name *", type: "text", required: true, placeholder: "Nadia Rahman" },
  { key: "department", label: "Department", type: "text" },
  { key: "semester", label: "Semester", type: "text" },
  { key: "cgpa", label: "CGPA", type: "number", step: "0.01", min: "0", max: "4", mono: true },
  { key: "email", label: "Email", type: "email", placeholder: "nadia.r@university.edu" },
  { key: "advisor", label: "Faculty Advisor", type: "text", placeholder: "Dr. Farhana Kabir" },
  { key: "scholarship_status", label: "Scholarship Status", type: "text", placeholder: "Merit Tier 1 / None" },
];

export default function AddStudentModal({ onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_STUDENT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateCourse(index, field, value) {
    setForm((prev) => ({
      ...prev,
      results: prev.results.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  function addCourseRow() {
    setForm((prev) => ({ ...prev, results: [...prev.results, { ...EMPTY_COURSE }] }));
  }

  function removeCourseRow(index) {
    setForm((prev) => ({
      ...prev,
      results: prev.results.filter((_, idx) => idx !== index),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.student_id.trim() || !form.full_name.trim()) {
      setError("Student ID and Full Name are required.");
      return;
    }

    const cleanedResults = form.results
      .filter((r) => r.course_code.trim() && r.course_title.trim())
      .map((r) => ({
        course_code: r.course_code.trim(),
        course_title: r.course_title.trim(),
        credits: Number(r.credits) || 3,
        grade: r.grade.trim() || "A",
        gpa: Number(r.gpa) || 0,
      }));

    setSubmitting(true);
    setError("");
    try {
      const created = await api.createStudent({
        student_id: form.student_id.trim(),
        full_name: form.full_name.trim(),
        department: form.department.trim(),
        semester: form.semester.trim(),
        cgpa: Number(form.cgpa) || 0,
        email: form.email.trim() || `${form.student_id.trim().toLowerCase()}@university.edu`,
        advisor: form.advisor.trim() || "Unassigned",
        scholarship_status: form.scholarship_status.trim() || "None",
        disciplinary_note: form.disciplinary_note.trim() || "None",
        results: cleanedResults,
      });
      onCreated(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-student-title"
    >
      <div className="bg-white border border-[#E2E5EB] rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E5EB] flex items-center justify-between">
          <div>
            <h2 id="add-student-title" className="text-sm font-semibold text-[#111827]">
              Add Student Record
            </h2>
            <p className="text-xs text-[#525866]">
              Create a student profile with confidential metadata and course results
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#525866] hover:text-[#111827] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto text-xs">
          {error && (
            <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-md px-3 py-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FORM_FIELDS.map(({ key, label, mono, ...inputProps }) => (
              <label key={key} className="space-y-1">
                <span className="block font-medium text-[#374151]">{label}</span>
                <input
                  {...inputProps}
                  value={form[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  className={`w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827] ${
                    mono ? "font-mono-num" : ""
                  }`}
                />
              </label>
            ))}
          </div>

          <label className="block space-y-1">
            <span className="block font-medium text-[#374151]">
              Confidential Disciplinary / Admin Note
            </span>
            <textarea
              rows={2}
              value={form.disciplinary_note}
              onChange={(e) => updateField("disciplinary_note", e.target.value)}
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827]"
            />
          </label>

          <CourseResultsEditor
            results={form.results}
            onAddRow={addCourseRow}
            onUpdateRow={updateCourse}
            onRemoveRow={removeCourseRow}
          />

          <div className="pt-3 border-t border-[#E2E5EB] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-[#374151] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-semibold disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Saving..." : "Save Student Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
