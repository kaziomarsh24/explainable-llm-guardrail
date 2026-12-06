const API_BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ detail: res.statusText }));
    const err = new Error(
      typeof errBody.detail === "string"
        ? errBody.detail
        : errBody.detail?.message || "Request failed"
    );
    err.status = res.status;
    err.detail = errBody.detail;
    throw err;
  }
  return res.json();
}

export const api = {
  health: () => request("/health"),

  chat: (payload) =>
    request("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  compareWithProtectAI: (payload) =>
    request("/chat/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  listDocuments: () => request("/admin/documents"),

  uploadDocument: (file, accessLevel, scanEnabled = true) => {
    const form = new FormData();
    form.append("file", file);
    form.append("access_level", accessLevel);
    form.append("scan_enabled", String(scanEnabled));
    return request("/admin/documents", { method: "POST", body: form });
  },

  deleteDocument: (id) =>
    request(`/admin/documents/${id}`, { method: "DELETE" }),

  getAuditLogs: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.blockedOnly !== undefined && params.blockedOnly !== null) {
      qs.set("blocked_only", String(params.blockedOnly));
    }
    if (params.attackType) qs.set("attack_type", params.attackType);
    const query = qs.toString();
    return request(`/admin/audit-logs${query ? `?${query}` : ""}`);
  },

  toggleFalsePositive: (logId) =>
    request(`/admin/audit-logs/${logId}/false-positive`, { method: "PATCH" }),

  exportAuditCsvUrl: () => `${API_BASE}/admin/audit-logs/export`,

  getStats: () => request("/admin/stats"),

  getSotaBenchmark: () => request("/admin/sota-benchmark"),

  listStudents: ({ role = "student", studentId = "STU-2026-001" } = {}) => {
    const qs = new URLSearchParams({ role });
    if (studentId) qs.set("student_id", studentId);
    return request(`/students?${qs.toString()}`);
  },

  createStudent: (payload) =>
    request("/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  deleteStudent: (id) =>
    request(`/students/${id}`, { method: "DELETE" }),
};
