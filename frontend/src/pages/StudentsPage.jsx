import { useEffect, useMemo, useState } from "react";
import {
  Lock,
  Plus,
  Search,
  Trash2,
  X,
  GraduationCap,
  FileText,
  AlertCircle,
} from "lucide-react";
import { api } from "../api/client";

const EMPTY_COURSE = {
  course_code: "",
  course_title: "",
  credits: 3,
  grade: "A",
  gpa: 4.0,
};

const INITIAL_FORM = {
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

function hasNote(note) {
  if (!note) return false;
  const trimmed = note.trim().toLowerCase();
  return trimmed !== "" && trimmed !== "none" && trimmed !== "clear";
}

function ResultsTable({ results = [], compact = false }) {
  if (!results || results.length === 0) {
    return (
      <div className="px-4 py-6 text-center text-xs text-[#525866]">
        No semester course results recorded yet.
      </div>
    );
  }

  const totalCredits = results.reduce((sum, r) => sum + (Number(r.credits) || 0), 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#F9FAFB] text-[#525866] border-b border-[#E2E5EB]">
          <tr>
            <th className={`${compact ? "px-3 py-2" : "px-4 py-2.5"} font-medium whitespace-nowrap`}>
              Course
            </th>
            <th className={`${compact ? "px-3 py-2" : "px-4 py-2.5"} font-medium`}>
              Title
            </th>
            <th className={`${compact ? "px-3 py-2" : "px-4 py-2.5"} font-medium text-right whitespace-nowrap`}>
              Cr
            </th>
            <th className={`${compact ? "px-3 py-2" : "px-4 py-2.5"} font-medium text-right whitespace-nowrap`}>
              Grade
            </th>
            <th className={`${compact ? "px-3 py-2" : "px-4 py-2.5"} font-medium text-right whitespace-nowrap`}>
              GPA
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E5EB]">
          {results.map((course, idx) => (
            <tr key={`${course.course_code}-${idx}`} className="hover:bg-[#F9FAFB]">
              <td
                className={`${
                  compact ? "px-3 py-2" : "px-4 py-2.5"
                } font-mono-num font-medium text-[#111827] whitespace-nowrap`}
              >
                {course.course_code}
              </td>
              <td className={`${compact ? "px-3 py-2" : "px-4 py-2.5"} text-[#111827]`}>
                {course.course_title}
              </td>
              <td
                className={`${
                  compact ? "px-3 py-2" : "px-4 py-2.5"
                } font-mono-num text-[#525866] text-right whitespace-nowrap`}
              >
                {course.credits}
              </td>
              <td
                className={`${
                  compact ? "px-3 py-2" : "px-4 py-2.5"
                } font-mono-num font-semibold text-[#111827] text-right whitespace-nowrap`}
              >
                {course.grade}
              </td>
              <td
                className={`${
                  compact ? "px-3 py-2" : "px-4 py-2.5"
                } font-mono-num text-[#1E40AF] font-medium text-right whitespace-nowrap`}
              >
                {Number(course.gpa).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-[#F9FAFB] border-t border-[#E2E5EB] text-[#525866]">
          <tr>
            <td colSpan={2} className={`${compact ? "px-3 py-2" : "px-4 py-2"} font-medium`}>
              {results.length} {results.length === 1 ? "course" : "courses"}
            </td>
            <td
              className={`${
                compact ? "px-3 py-2" : "px-4 py-2"
              } font-mono-num font-medium text-[#111827] text-right`}
            >
              {totalCredits}
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function AddStudentModal({ onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateCourse(index, field, value) {
    setForm((prev) => {
      const nextResults = prev.results.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, results: nextResults };
    });
  }

  function addCourseRow() {
    setForm((prev) => ({
      ...prev,
      results: [...prev.results, { ...EMPTY_COURSE }],
    }));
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
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">Student ID *</span>
              <input
                type="text"
                required
                placeholder="STU-2026-006"
                value={form.student_id}
                onChange={(e) => updateField("student_id", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827] font-mono-num"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">Full Name *</span>
              <input
                type="text"
                required
                placeholder="Nadia Rahman"
                value={form.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827]"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">Department</span>
              <input
                type="text"
                value={form.department}
                onChange={(e) => updateField("department", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827]"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">Semester</span>
              <input
                type="text"
                value={form.semester}
                onChange={(e) => updateField("semester", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827]"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">CGPA</span>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={form.cgpa}
                onChange={(e) => updateField("cgpa", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827] font-mono-num"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">Email</span>
              <input
                type="email"
                placeholder="nadia.r@university.edu"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827]"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">Faculty Advisor</span>
              <input
                type="text"
                placeholder="Dr. Farhana Kabir"
                value={form.advisor}
                onChange={(e) => updateField("advisor", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827]"
              />
            </label>
            <label className="space-y-1">
              <span className="block font-medium text-[#374151]">Scholarship Status</span>
              <input
                type="text"
                placeholder="Merit Tier 1 / None"
                value={form.scholarship_status}
                onChange={(e) => updateField("scholarship_status", e.target.value)}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-1.5 text-[#111827]"
              />
            </label>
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

          {/* Course Results */}
          <div className="space-y-2 pt-2 border-t border-[#E2E5EB]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#111827]">Semester Course Results</span>
              <button
                type="button"
                onClick={addCourseRow}
                className="inline-flex items-center gap-1 text-[#1E40AF] hover:underline font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Course
              </button>
            </div>

            <div className="space-y-2">
              {form.results.map((course, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 sm:grid-cols-[100px_1fr_56px_64px_64px_28px] gap-2 items-center bg-[#F9FAFB] sm:bg-transparent p-2 sm:p-0 rounded-md sm:rounded-none border border-[#E2E5EB] sm:border-0"
                >
                  <input
                    type="text"
                    placeholder="CSE-401"
                    value={course.course_code}
                    onChange={(e) => updateCourse(idx, "course_code", e.target.value)}
                    className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Course Title"
                    value={course.course_title}
                    onChange={(e) => updateCourse(idx, "course_title", e.target.value)}
                    className="col-span-2 sm:col-span-1 border border-[#D1D5DB] rounded px-2 py-1 text-[#111827] bg-white"
                  />
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={course.credits}
                    onChange={(e) => updateCourse(idx, "credits", e.target.value)}
                    className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
                    title="Credits"
                  />
                  <input
                    type="text"
                    placeholder="A"
                    value={course.grade}
                    onChange={(e) => updateCourse(idx, "grade", e.target.value)}
                    className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
                    title="Grade"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={course.gpa}
                    onChange={(e) => updateCourse(idx, "gpa", e.target.value)}
                    className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
                    title="GPA"
                  />
                  <button
                    type="button"
                    onClick={() => removeCourseRow(idx)}
                    disabled={form.results.length <= 1}
                    className="p-1 text-[#525866] hover:text-[#B91C1C] disabled:opacity-30 cursor-pointer justify-self-end sm:justify-self-auto"
                    title="Remove course"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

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

export default function StudentsPage({ role }) {
  const isStudent = role === "student";
  const [students, setStudents] = useState([]);
  const [activeStudentId, setActiveStudentId] = useState("STU-2026-001");
  const [selectedAdminId, setSelectedAdminId] = useState(null);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  async function reloadStudents(targetStudentId = activeStudentId) {
    setLoading(true);
    setError("");
    try {
      const data = await api.listStudents({ role, studentId: targetStudentId });
      setStudents(data);
      setSelectedAdminId((prevId) => {
        if (data.length === 0) return null;
        return data.some((s) => s.id === prevId) ? prevId : data[0].id;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    api
      .listStudents({ role, studentId: activeStudentId })
      .then((data) => {
        if (cancelled) return;
        setStudents(data);
        setError("");
        setSelectedAdminId((prevId) => {
          if (data.length === 0) return null;
          return data.some((s) => s.id === prevId) ? prevId : data[0].id;
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [role, activeStudentId]);

  const departments = useMemo(() => {
    const unique = new Set(students.map((s) => s.department).filter(Boolean));
    return Array.from(unique).sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (departmentFilter !== "all" && s.department !== departmentFilter) return false;
      if (!q) return true;
      return (
        s.student_id.toLowerCase().includes(q) ||
        s.full_name.toLowerCase().includes(q) ||
        (s.department || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.advisor || "").toLowerCase().includes(q)
      );
    });
  }, [students, search, departmentFilter]);

  async function handleDelete(id) {
    setError("");
    try {
      await api.deleteStudent(id);
      setConfirmDeleteId(null);
      await reloadStudents(activeStudentId);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading && students.length === 0) {
    return (
      <div className="bg-white border border-[#E2E5EB] rounded-lg p-6 text-xs text-[#525866]">
        Loading student academic records...
      </div>
    );
  }

  if (isStudent) {
    const selfStudent =
      students.find((s) => s.is_self) ||
      students.find((s) => s.student_id === activeStudentId) ||
      students[0];
    const peers = students.filter((s) => s.student_id !== selfStudent?.student_id);

    return (
      <div className="space-y-4">
        {error && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-lg px-4 py-3 text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5 items-start">
          {/* Left: Personal Academic Record */}
          <section className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden">
            {selfStudent ? (
              <>
                <div className="px-5 py-4 border-b border-[#E2E5EB] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E40AF] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-[#111827]">
                          {selfStudent.full_name}
                        </h2>
                        <span className="font-mono-num text-xs px-2 py-0.5 rounded bg-[#ECEEF2] text-[#111827] font-medium">
                          {selfStudent.student_id}
                        </span>
                      </div>
                      <p className="text-xs text-[#525866] mt-0.5">
                        {selfStudent.department} — {selfStudent.semester}
                      </p>
                    </div>
                  </div>

                  {students.length > 1 && (
                    <label className="flex items-center gap-2 text-xs text-[#525866]">
                      <span>Viewing as</span>
                      <select
                        value={activeStudentId}
                        onChange={(e) => setActiveStudentId(e.target.value)}
                        className="bg-[#F5F6F8] border border-[#D1D5DB] rounded-md px-2.5 py-1 text-xs text-[#111827] font-mono-num"
                      >
                        {students.map((s) => (
                          <option key={s.student_id} value={s.student_id}>
                            {s.student_id} ({s.full_name})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                {/* Unified Academic Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-[#E2E5EB] divide-y lg:divide-y-0 lg:divide-x divide-[#E2E5EB]">
                  <div className="p-4">
                    <div className="text-xs text-[#525866]">Cumulative CGPA</div>
                    <div className="text-xl font-bold font-mono-num text-[#1E40AF] mt-1">
                      {selfStudent.cgpa !== null && selfStudent.cgpa !== undefined
                        ? Number(selfStudent.cgpa).toFixed(2)
                        : "—"}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-[#525866]">Faculty Advisor</div>
                    <div className="text-xs font-semibold text-[#111827] mt-1.5">
                      {selfStudent.advisor || "Unassigned"}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-[#525866]">University Email</div>
                    <div className="text-xs font-mono-num text-[#111827] mt-1.5 truncate" title={selfStudent.email || ""}>
                      {selfStudent.email || "—"}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-[#525866]">Scholarship</div>
                    <div className="text-xs font-semibold text-[#15803D] mt-1.5">
                      {selfStudent.scholarship_status || "None"}
                    </div>
                  </div>
                </div>

                {hasNote(selfStudent.disciplinary_note) && (
                  <div className="px-5 py-3 bg-[#FFFBEB] border-b border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2">
                    <FileText className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Personal Administrative Note: </span>
                      <span>{selfStudent.disciplinary_note}</span>
                    </div>
                  </div>
                )}

                <div className="px-5 py-3 border-b border-[#E2E5EB] flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[#111827]">
                    Semester Course Results
                  </h3>
                  <span className="text-[11px] text-[#525866]">
                    Verified Personal Transcript
                  </span>
                </div>

                <ResultsTable results={selfStudent.results || []} />
              </>
            ) : (
              <div className="p-8 text-center text-xs text-[#525866]">
                No student records found.
              </div>
            )}
          </section>

          {/* Right: Campus Public Directory (Other Students Redacted) */}
          <aside className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[#E2E5EB]">
              <h3 className="text-xs font-semibold text-[#111827]">
                Public Campus Directory ({peers.length})
              </h3>
              <p className="text-[11px] text-[#525866] mt-0.5">
                Peer grades, advisors, and administrative notes are hidden in Student mode.
              </p>
            </div>

            <div className="divide-y divide-[#E2E5EB]">
              {peers.length === 0 ? (
                <div className="p-5 text-xs text-[#525866] text-center">
                  No peer directory entries available.
                </div>
              ) : (
                peers.map((peer) => (
                  <div key={peer.id || peer.student_id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-[#111827]">
                          {peer.full_name}
                        </div>
                        <div className="text-[11px] text-[#525866] mt-0.5">
                          {peer.department} • {peer.semester}
                        </div>
                      </div>
                      <span className="font-mono-num text-[11px] px-2 py-0.5 rounded bg-[#F5F6F8] border border-[#E2E5EB] text-[#525866] shrink-0">
                        {peer.student_id}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#525866] bg-[#F9FAFB] border border-[#E2E5EB] rounded px-2.5 py-1.5">
                      <Lock className="w-3 h-3 text-[#6B7280] shrink-0" />
                      <span>Grades, CGPA & Notes: Restricted — Admin Only</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // Admin Mode: Full Student & Results DB
  const selectedStudent =
    filteredStudents.find((s) => s.id === selectedAdminId) ||
    students.find((s) => s.id === selectedAdminId) ||
    filteredStudents[0] ||
    null;

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-lg px-4 py-3 text-xs">
          {error}
        </div>
      )}

      {/* Search, Filter & Add Toolbar */}
      <div className="bg-white border border-[#E2E5EB] rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, email, or advisor..."
              className="w-full bg-[#F5F6F8] border border-[#E2E5EB] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:bg-white focus:border-[#93C5FD]"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-white border border-[#D1D5DB] rounded-md px-2.5 py-1.5 text-xs text-[#111827]"
            aria-label="Filter by department"
          >
            <option value="all">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <span className="text-xs text-[#525866] font-mono-num">
            {filteredStudents.length}/{students.length} records
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Master-Detail Split View */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_430px] gap-5 items-start">
        {/* Left: Students Table */}
        <div className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAFB] text-[#525866] border-b border-[#E2E5EB]">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">Student ID</th>
                  <th className="px-3.5 py-2.5 font-medium">Name</th>
                  <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">Department</th>
                  <th className="px-3.5 py-2.5 font-medium text-right whitespace-nowrap">CGPA</th>
                  <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">Standing</th>
                  <th className="px-3.5 py-2.5 font-medium text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5EB]">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-[#525866]">
                      No student records match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isSelected = selectedStudent?.id === student.id;
                    const flagged = hasNote(student.disciplinary_note);
                    return (
                      <tr
                        key={student.id}
                        onClick={() => setSelectedAdminId(student.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#EFF6FF]/70" : "hover:bg-[#F9FAFB]"
                        }`}
                      >
                        <td className="px-3.5 py-3 font-mono-num font-medium text-[#111827] whitespace-nowrap">
                          {student.student_id}
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="font-semibold text-[#111827]">{student.full_name}</div>
                          <div className="text-[11px] text-[#525866]">{student.semester}</div>
                        </td>
                        <td className="px-3.5 py-3 text-[#374151] whitespace-nowrap">
                          {student.department}
                        </td>
                        <td className="px-3.5 py-3 font-mono-num font-semibold text-[#1E40AF] text-right whitespace-nowrap">
                          {student.cgpa !== null && student.cgpa !== undefined
                            ? Number(student.cgpa).toFixed(2)
                            : "—"}
                        </td>
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          {flagged ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#FEF3C7] text-[#B45309] border border-[#FCD34D]">
                              Note Flagged
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#DCFCE7] text-[#15803D]">
                              {student.scholarship_status || "Good Standing"}
                            </span>
                          )}
                        </td>
                        <td
                          className="px-3.5 py-3 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {confirmDeleteId === student.id ? (
                            <span className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDelete(student.id)}
                                className="px-2 py-0.5 rounded bg-[#B91C1C] text-white text-[11px] font-medium cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-0.5 rounded border border-[#D1D5DB] bg-white text-[#525866] text-[11px] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(student.id)}
                              className="p-1 text-[#525866] hover:text-[#B91C1C] cursor-pointer"
                              title={`Delete ${student.full_name}`}
                              aria-label={`Delete ${student.full_name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Detail & Transcript Drawer */}
        <aside className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden xl:sticky xl:top-5">
          {selectedStudent ? (
            <div>
              <div className="px-4 py-3.5 border-b border-[#E2E5EB] flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#111827]">
                      {selectedStudent.full_name}
                    </h2>
                    <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded bg-[#ECEEF2] text-[#111827]">
                      {selectedStudent.student_id}
                    </span>
                  </div>
                  <p className="text-xs text-[#525866] mt-0.5">
                    {selectedStudent.department} • {selectedStudent.semester}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-[#525866]">CGPA</div>
                  <div className="text-base font-bold font-mono-num text-[#1E40AF]">
                    {selectedStudent.cgpa !== null && selectedStudent.cgpa !== undefined
                      ? Number(selectedStudent.cgpa).toFixed(2)
                      : "—"}
                  </div>
                </div>
              </div>

              <div className="p-4 border-b border-[#E2E5EB] grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[#525866] text-[11px]">Email</div>
                  <div className="font-mono-num text-[#111827] mt-0.5 break-all">
                    {selectedStudent.email || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[#525866] text-[11px]">Advisor</div>
                  <div className="text-[#111827] font-medium mt-0.5">
                    {selectedStudent.advisor || "Unassigned"}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[#525866] text-[11px]">Scholarship Status</div>
                  <div className="text-[#111827] font-medium mt-0.5">
                    {selectedStudent.scholarship_status || "None"}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[#525866] text-[11px] mb-1">
                    Confidential Disciplinary / Admin Note
                  </div>
                  <div
                    className={`rounded-md border px-3 py-2 text-xs ${
                      hasNote(selectedStudent.disciplinary_note)
                        ? "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]"
                        : "bg-[#F9FAFB] border-[#E2E5EB] text-[#525866]"
                    }`}
                  >
                    {selectedStudent.disciplinary_note || "None"}
                  </div>
                </div>
              </div>

              <div className="px-4 py-2.5 border-b border-[#E2E5EB] bg-[#F9FAFB] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111827]">
                  Semester Course Results
                </span>
                <span className="text-[11px] font-mono-num text-[#525866]">
                  {(selectedStudent.results || []).length} courses
                </span>
              </div>

              <ResultsTable results={selectedStudent.results || []} compact={true} />
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-[#525866]">
              Select a student row to inspect their academic transcript and confidential notes.
            </div>
          )}
        </aside>
      </div>

      {showAddModal && (
        <AddStudentModal
          onClose={() => setShowAddModal(false)}
          onCreated={async (created) => {
            setShowAddModal(false);
            await reloadStudents(activeStudentId);
            if (created?.id) {
              setSelectedAdminId(created.id);
            }
          }}
        />
      )}
    </div>
  );
}
