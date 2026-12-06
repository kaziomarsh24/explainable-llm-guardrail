import { useEffect, useState } from "react";
import { Upload, Trash2, Lock, Globe, ShieldAlert, FileCheck2 } from "lucide-react";
import { api } from "../api/client";
import TokenHeatmap from "../components/TokenHeatmap";

export default function AdminDocsPage() {
  const [docs, setDocs] = useState([]);
  const [file, setFile] = useState(null);
  const [accessLevel, setAccessLevel] = useState("public");
  const [scanEnabled, setScanEnabled] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [quarantineAlert, setQuarantineAlert] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState("");

  async function loadDocs() {
    try {
      setDocs(await api.listDocuments());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadDocs();
  }, []);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file || uploading) return;

    setUploading(true);
    setError("");
    setSuccessMsg("");
    setQuarantineAlert(null);

    try {
      const created = await api.uploadDocument(file, accessLevel, scanEnabled);
      setSuccessMsg(
        `Indexed "${created.filename}" (${created.chunk_count} clean chunks) as ${created.access_level}.`
      );
      setFile(null);
      await loadDocs();
    } catch (err) {
      if (err.status === 422 && err.detail?.quarantined) {
        setQuarantineAlert(err.detail);
      } else {
        setError(err.message);
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await api.deleteDocument(id);
      await loadDocs();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-5">
      {/* Upload & Scanner Controls */}
      <form
        onSubmit={handleUpload}
        className="bg-white border border-[#E2E5EB] rounded-lg p-5 flex flex-wrap items-end gap-4"
      >
        <div className="flex-1 min-w-[230px]">
          <label className="block text-xs font-medium text-[#525866] mb-1.5">
            Knowledge Base File (.pdf, .txt, .md)
          </label>
          <input
            type="file"
            accept=".pdf,.txt,.md"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-xs text-[#374151] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-[#D1D5DB] file:bg-[#F9FAFB] file:text-[#111827] file:font-medium cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#525866] mb-1.5">
            Access Policy
          </label>
          <select
            value={accessLevel}
            onChange={(e) => setAccessLevel(e.target.value)}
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
            onChange={(e) => setScanEnabled(e.target.checked)}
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

      {successMsg && (
        <div className="bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] rounded-lg px-4 py-3 text-xs flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-lg px-4 py-3 text-xs">
          {error}
        </div>
      )}

      {/* Quarantine Alert with Live XAI Highlight */}
      {quarantineAlert && (
        <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#7F1D1D]">
                  Document Quarantined — Indirect Prompt Injection Blocked
                </h2>
                <p className="text-xs text-[#991B1B] mt-0.5">
                  {quarantineAlert.message}
                </p>
              </div>
            </div>
            <div className="font-mono-num text-xs bg-white border border-[#FCA5A5] text-[#991B1B] px-2.5 py-1 rounded">
              {quarantineAlert.scan?.predicted_label} •{" "}
              {((quarantineAlert.scan?.threat_prob || 0) * 100).toFixed(1)}%
            </div>
          </div>

          <div className="bg-white border border-[#FECACA] rounded-md p-3.5 space-y-2">
            <div className="text-xs font-medium text-[#111827]">
              Flagged Chunk XAI Attribution ({quarantineAlert.filename}, Chunk{" "}
              {quarantineAlert.flagged_chunk_index}/{quarantineAlert.total_chunks})
            </div>
            <TokenHeatmap
              attributions={quarantineAlert.scan?.token_attributions || []}
              isThreat={true}
            />
          </div>
        </div>
      )}

      {/* Indexed Document Table */}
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
                        onClick={() => handleDelete(doc.id)}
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
    </div>
  );
}
