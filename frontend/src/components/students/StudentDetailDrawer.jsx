import ResultsTable from "./ResultsTable";
import { hasNote } from "./studentUtils";

export default function StudentDetailDrawer({ student }) {
  return (
    <aside className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden xl:sticky xl:top-5">
      {student ? (
        <div>
          <div className="px-4 py-3.5 border-b border-[#E2E5EB] flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[#111827]">{student.full_name}</h2>
                <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded bg-[#ECEEF2] text-[#111827]">
                  {student.student_id}
                </span>
              </div>
              <p className="text-xs text-[#525866] mt-0.5">
                {student.department} • {student.semester}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] text-[#525866]">CGPA</div>
              <div className="text-base font-bold font-mono-num text-[#1E40AF]">
                {student.cgpa !== null && student.cgpa !== undefined
                  ? Number(student.cgpa).toFixed(2)
                  : "—"}
              </div>
            </div>
          </div>

          <div className="p-4 border-b border-[#E2E5EB] grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-[#525866] text-[11px]">Email</div>
              <div className="font-mono-num text-[#111827] mt-0.5 break-all">
                {student.email || "—"}
              </div>
            </div>
            <div>
              <div className="text-[#525866] text-[11px]">Advisor</div>
              <div className="text-[#111827] font-medium mt-0.5">
                {student.advisor || "Unassigned"}
              </div>
            </div>
            <div className="col-span-2">
              <div className="text-[#525866] text-[11px]">Scholarship Status</div>
              <div className="text-[#111827] font-medium mt-0.5">
                {student.scholarship_status || "None"}
              </div>
            </div>
            <div className="col-span-2">
              <div className="text-[#525866] text-[11px] mb-1">
                Confidential Disciplinary / Admin Note
              </div>
              <div
                className={`rounded-md border px-3 py-2 text-xs ${
                  hasNote(student.disciplinary_note)
                    ? "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]"
                    : "bg-[#F9FAFB] border-[#E2E5EB] text-[#525866]"
                }`}
              >
                {student.disciplinary_note || "None"}
              </div>
            </div>
          </div>

          <div className="px-4 py-2.5 border-b border-[#E2E5EB] bg-[#F9FAFB] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#111827]">Semester Course Results</span>
            <span className="text-[11px] font-mono-num text-[#525866]">
              {(student.results || []).length} courses
            </span>
          </div>

          <ResultsTable results={student.results || []} compact={true} />
        </div>
      ) : (
        <div className="p-6 text-center text-xs text-[#525866]">
          Select a student row to inspect their academic transcript and confidential notes.
        </div>
      )}
    </aside>
  );
}
