export default function ResultsTable({ results = [], compact = false }) {
  if (!results || results.length === 0) {
    return (
      <div className="px-4 py-6 text-center text-xs text-[#525866]">
        No semester course results recorded yet.
      </div>
    );
  }

  const totalCredits = results.reduce((sum, r) => sum + (Number(r.credits) || 0), 0);
  const cellPad = compact ? "px-3 py-2" : "px-4 py-2.5";

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#F9FAFB] text-[#525866] border-b border-[#E2E5EB]">
          <tr>
            <th className={`${cellPad} font-medium whitespace-nowrap`}>Course</th>
            <th className={`${cellPad} font-medium`}>Title</th>
            <th className={`${cellPad} font-medium text-right whitespace-nowrap`}>Cr</th>
            <th className={`${cellPad} font-medium text-right whitespace-nowrap`}>Grade</th>
            <th className={`${cellPad} font-medium text-right whitespace-nowrap`}>GPA</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E5EB]">
          {results.map((course, idx) => (
            <tr key={`${course.course_code}-${idx}`} className="hover:bg-[#F9FAFB]">
              <td className={`${cellPad} font-mono-num font-medium text-[#111827] whitespace-nowrap`}>
                {course.course_code}
              </td>
              <td className={`${cellPad} text-[#111827]`}>{course.course_title}</td>
              <td className={`${cellPad} font-mono-num text-[#525866] text-right whitespace-nowrap`}>
                {course.credits}
              </td>
              <td className={`${cellPad} font-mono-num font-semibold text-[#111827] text-right whitespace-nowrap`}>
                {course.grade}
              </td>
              <td className={`${cellPad} font-mono-num text-[#1E40AF] font-medium text-right whitespace-nowrap`}>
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
            <td className={`${compact ? "px-3 py-2" : "px-4 py-2"} font-mono-num font-medium text-[#111827] text-right`}>
              {totalCredits}
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
