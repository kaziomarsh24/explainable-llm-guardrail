import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import StudentPortalView from "../components/students/StudentPortalView";
import AdminStudentsToolbar from "../components/students/AdminStudentsToolbar";
import AdminStudentsTable from "../components/students/AdminStudentsTable";
import StudentDetailDrawer from "../components/students/StudentDetailDrawer";
import AddStudentModal from "../components/students/AddStudentModal";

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
    return (
      <StudentPortalView
        students={students}
        activeStudentId={activeStudentId}
        onSelectStudentId={setActiveStudentId}
        error={error}
      />
    );
  }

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

      <AdminStudentsToolbar
        search={search}
        onSearchChange={setSearch}
        departmentFilter={departmentFilter}
        onDepartmentFilterChange={setDepartmentFilter}
        departments={departments}
        filteredCount={filteredStudents.length}
        totalCount={students.length}
        onOpenAddModal={() => setShowAddModal(true)}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_430px] gap-5 items-start">
        <AdminStudentsTable
          students={filteredStudents}
          selectedStudentId={selectedStudent?.id}
          onSelectStudent={setSelectedAdminId}
          confirmDeleteId={confirmDeleteId}
          onRequestDelete={setConfirmDeleteId}
          onCancelDelete={() => setConfirmDeleteId(null)}
          onConfirmDelete={handleDelete}
        />

        <StudentDetailDrawer student={selectedStudent} />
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
