import { useEffect, useState } from "react";
import { FileCheck2 } from "lucide-react";
import { api } from "../api/client";
import DocUploadForm from "../components/docs/DocUploadForm";
import QuarantineAlert from "../components/docs/QuarantineAlert";
import IndexedDocsTable from "../components/docs/IndexedDocsTable";

export default function AdminDocsPage() {
  const [docs, setDocs] = useState([]);
  const [file, setFile] = useState(null);
  const [accessLevel, setAccessLevel] = useState("public");
  const [scanEnabled, setScanEnabled] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [quarantineAlert, setQuarantineAlert] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState("");

  async function reloadDocs() {
    try {
      setDocs(await api.listDocuments());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    let cancelled = false;
    api
      .listDocuments()
      .then((list) => {
        if (!cancelled) setDocs(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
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
      await reloadDocs();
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
      await reloadDocs();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <DocUploadForm
        file={file}
        onFileChange={setFile}
        accessLevel={accessLevel}
        onAccessLevelChange={setAccessLevel}
        scanEnabled={scanEnabled}
        onScanEnabledChange={setScanEnabled}
        uploading={uploading}
        onSubmit={handleUpload}
      />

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

      <QuarantineAlert quarantineAlert={quarantineAlert} />
      <IndexedDocsTable docs={docs} onDelete={handleDelete} />
    </div>
  );
}
