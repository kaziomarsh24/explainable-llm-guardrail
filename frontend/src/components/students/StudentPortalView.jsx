import { Lock, GraduationCap, FileText } from "lucide-react";
import ResultsTable from "./ResultsTable";
import { hasNote } from "./studentUtils";

export default function StudentPortalView({
  students,
  activeStudentId,
  onSelectStudentId,
  error,
}) {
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
                      onChange={(e) => onSelectStudentId(e.target.value)}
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
                  <div
                    className="text-xs font-mono-num text-[#111827] mt-1.5 truncate"
                    title={selfStudent.email || ""}
                  >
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
                <h3 className="text-xs font-semibold text-[#111827]">Semester Course Results</h3>
                <span className="text-[11px] text-[#525866]">Verified Personal Transcript</span>
              </div>

              <ResultsTable results={selfStudent.results || []} />
            </>
          ) : (
            <div className="p-8 text-center text-xs text-[#525866]">No student records found.</div>
          )}
        </section>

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
                      <div className="text-xs font-semibold text-[#111827]">{peer.full_name}</div>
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
