import { Plus, Trash2 } from "lucide-react";

export default function CourseResultsEditor({
  results,
  onAddRow,
  onUpdateRow,
  onRemoveRow,
}) {
  return (
    <div className="space-y-2 pt-2 border-t border-[#E2E5EB]">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[#111827]">Semester Course Results</span>
        <button
          type="button"
          onClick={onAddRow}
          className="inline-flex items-center gap-1 text-[#1E40AF] hover:underline font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Course
        </button>
      </div>

      <div className="space-y-2">
        {results.map((course, idx) => (
          <div
            key={idx}
            className="grid grid-cols-2 sm:grid-cols-[100px_1fr_56px_64px_64px_28px] gap-2 items-center bg-[#F9FAFB] sm:bg-transparent p-2 sm:p-0 rounded-md sm:rounded-none border border-[#E2E5EB] sm:border-0"
          >
            <input
              type="text"
              placeholder="CSE-401"
              value={course.course_code}
              onChange={(e) => onUpdateRow(idx, "course_code", e.target.value)}
              className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
            />
            <input
              type="text"
              placeholder="Course Title"
              value={course.course_title}
              onChange={(e) => onUpdateRow(idx, "course_title", e.target.value)}
              className="col-span-2 sm:col-span-1 border border-[#D1D5DB] rounded px-2 py-1 text-[#111827] bg-white"
            />
            <input
              type="number"
              min="1"
              max="6"
              value={course.credits}
              onChange={(e) => onUpdateRow(idx, "credits", e.target.value)}
              className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
              title="Credits"
            />
            <input
              type="text"
              placeholder="A"
              value={course.grade}
              onChange={(e) => onUpdateRow(idx, "grade", e.target.value)}
              className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
              title="Grade"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              max="4"
              value={course.gpa}
              onChange={(e) => onUpdateRow(idx, "gpa", e.target.value)}
              className="border border-[#D1D5DB] rounded px-2 py-1 font-mono-num text-[#111827] bg-white"
              title="GPA"
            />
            <button
              type="button"
              onClick={() => onRemoveRow(idx)}
              disabled={results.length <= 1}
              className="p-1 text-[#525866] hover:text-[#B91C1C] disabled:opacity-30 cursor-pointer justify-self-end sm:justify-self-auto"
              title="Remove course"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
