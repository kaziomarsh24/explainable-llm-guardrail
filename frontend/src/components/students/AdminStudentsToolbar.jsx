import { Plus, Search } from "lucide-react";

export default function AdminStudentsToolbar({
  search,
  onSearchChange,
  departmentFilter,
  onDepartmentFilterChange,
  departments,
  filteredCount,
  totalCount,
  onOpenAddModal,
}) {
  return (
    <div className="bg-white border border-[#E2E5EB] rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, ID, email, or advisor..."
            className="w-full bg-[#F5F6F8] border border-[#E2E5EB] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:bg-white focus:border-[#93C5FD]"
          />
        </div>

        <select
          value={departmentFilter}
          onChange={(e) => onDepartmentFilterChange(e.target.value)}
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
          {filteredCount}/{totalCount} records
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenAddModal}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Add Student</span>
      </button>
    </div>
  );
}
