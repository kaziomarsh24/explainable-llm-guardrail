import { Trash2 } from "lucide-react";
import { hasNote } from "./studentUtils";

export default function AdminStudentsTable({
  students,
  selectedStudentId,
  onSelectStudent,
  confirmDeleteId,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  return (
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
            {students.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#525866]">
                  No student records match the current filter.
                </td>
              </tr>
            ) : (
              students.map((student) => {
                const isSelected = selectedStudentId === student.id;
                const flagged = hasNote(student.disciplinary_note);
                return (
                  <tr
                    key={student.id}
                    onClick={() => onSelectStudent(student.id)}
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
                            onClick={() => onConfirmDelete(student.id)}
                            className="px-2 py-0.5 rounded bg-[#B91C1C] text-white text-[11px] font-medium cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={onCancelDelete}
                            className="px-2 py-0.5 rounded border border-[#D1D5DB] bg-white text-[#525866] text-[11px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRequestDelete(student.id)}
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
  );
}
