import { Trash2, Lock, Globe } from "lucide-react";

export default function IndexedDocsTable({ docs, onDelete }) {
  return (
    <div className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E2E5EB] flex items-center justify-between">
        <h2 className="text-xs font-semibold text-[#111827]">
          Indexed Knowledge Base ({docs.length})
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F9FAFB] text-[#525866] border-b border-[#E2E5EB]">
            <tr>
              <th className="px-4 py-2.5 font-medium">Filename</th>
              <th className="px-4 py-2.5 font-medium">Access Level</th>
              <th className="px-4 py-2.5 font-medium">Chunks</th>
              <th className="px-4 py-2.5 font-medium">File Size</th>
              <th className="px-4 py-2.5 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5EB]">
            {docs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#525866]">
                  No documents indexed yet. Upload a Public policy or Confidential document above to start RAG testing.
                </td>
              </tr>
            ) : (
              docs.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-3 font-medium text-[#111827]">{doc.filename}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${
                        doc.access_level === "confidential"
                          ? "bg-[#FEE2E2] text-[#B91C1C]"
                          : "bg-[#DCFCE7] text-[#15803D]"
                      }`}
                    >
                      {doc.access_level === "confidential" ? (
                        <Lock className="w-3 h-3" />
                      ) : (
                        <Globe className="w-3 h-3" />
                      )}
                      {doc.access_level}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono-num text-[#111827]">{doc.chunk_count}</td>
                  <td className="px-4 py-3 font-mono-num text-[#525866]">
                    {(doc.file_size_bytes / 1024).toFixed(1)} KB
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDelete(doc.id)}
                      className="text-[#525866] hover:text-[#B91C1C] p-1 cursor-pointer"
                      title="Remove document from vector store"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
