import { Upload } from "lucide-react";

export default function DocUploadForm({
  file,
  onFileChange,
  accessLevel,
  onAccessLevelChange,
  scanEnabled,
  onScanEnabledChange,
  uploading,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white border border-[#E2E5EB] rounded-lg p-5 flex flex-wrap items-end gap-4"
    >
      <div className="flex-1 min-w-[230px]">
        <label className="block text-xs font-medium text-[#525866] mb-1.5">
          Knowledge Base File (.pdf, .txt, .md)
        </label>
        <input
          type="file"
          accept=".pdf,.txt,.md"
          onChange={(e) => onFileChange(e.target.files?.[0] || null)}
          className="block w-full text-xs text-[#374151] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-[#D1D5DB] file:bg-[#F9FAFB] file:text-[#111827] file:font-medium cursor-pointer"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525866] mb-1.5">
          Access Policy
        </label>
        <select
          value={accessLevel}
          onChange={(e) => onAccessLevelChange(e.target.value)}
          className="bg-white border border-[#D1D5DB] rounded-md px-3 py-1.5 text-xs text-[#111827]"
        >
          <option value="public">Public (User RAG)</option>
          <option value="confidential">Confidential (Admin Only)</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-xs text-[#111827] py-1.5 cursor-pointer">
        <input
          type="checkbox"
          checked={scanEnabled}
          onChange={(e) => onScanEnabledChange(e.target.checked)}
          className="accent-[#1E40AF] w-4 h-4"
        />
        <span>Scan chunks for hidden injection</span>
      </label>

      <button
        type="submit"
        disabled={!file || uploading}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5" />
        {uploading ? "Scanning & Indexing..." : "Upload & Scan"}
      </button>
    </form>
  );
}
