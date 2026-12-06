import { useEffect, useState } from "react";
import { Download, Flag } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../api/client";

export default function SecurityDashboard() {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [blockedOnly, setBlockedOnly] = useState("all");

  async function loadData() {
    const filterParam =
      blockedOnly === "blocked" ? true : blockedOnly === "allowed" ? false : null;
    const [s, l] = await Promise.all([
      api.getStats(),
      api.getAuditLogs({ blockedOnly: filterParam }),
    ]);
    setStats(s);
    setLogs(l);
  }

  useEffect(() => {
    loadData().catch(() => {});
  }, [blockedOnly]);

  async function handleToggleFP(logId) {
    try {
      await api.toggleFalsePositive(logId);
      await loadData();
    } catch {
      // ignore
    }
  }

  const chartData = stats
    ? Object.entries(stats.attack_breakdown).map(([name, count]) => ({ name, count }))
    : [];

  return (
    <div className="space-y-5">
      {/* Unified KPI Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E5EB] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-[#E2E5EB]">
          <div className="p-4">
            <div className="text-xs text-[#525866]">Total Requests</div>
            <div className="text-2xl font-bold font-mono-num text-[#111827] mt-1">
              {stats.total_requests}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs text-[#525866]">Blocked Attacks</div>
            <div className="text-2xl font-bold font-mono-num text-[#B91C1C] mt-1">
              {stats.blocked_requests}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs text-[#525866]">Avg Guardrail Latency</div>
            <div className="text-2xl font-bold font-mono-num text-[#1E40AF] mt-1">
              {stats.avg_guardrail_latency_ms} ms
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs text-[#525866]">False-Positive / Over-Refusal</div>
            <div className="text-2xl font-bold font-mono-num text-[#B45309] mt-1">
              {stats.false_positive_rate_pct}%
              <span className="text-xs font-normal text-[#525866] ml-1.5">
                ({stats.false_positives}/{stats.blocked_requests})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Attack Category Breakdown */}
      {chartData.length > 0 && (
        <div className="bg-white border border-[#E2E5EB] rounded-lg p-5">
          <h2 className="text-xs font-semibold text-[#111827] mb-4">
            Detected Verdict Distribution (Benign vs Injection)
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="name" stroke="#525866" fontSize={11} />
                <YAxis stroke="#525866" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E5EB",
                    fontSize: "12px",
                    borderRadius: "6px",
                  }}
                />
                <Bar dataKey="count" fill="#1E40AF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Audit Log Table */}
      <div className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E5EB] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xs font-semibold text-[#111827]">
            Security Audit Log ({logs.length})
          </h2>

          <div className="flex items-center gap-2">
            <select
              value={blockedOnly}
              onChange={(e) => setBlockedOnly(e.target.value)}
              className="bg-white border border-[#D1D5DB] rounded-md px-2.5 py-1 text-xs text-[#111827]"
            >
              <option value="all">All Events</option>
              <option value="blocked">Blocked Only</option>
              <option value="allowed">Allowed Only</option>
            </select>

            <a
              href={api.exportAuditCsvUrl()}
              download="security_audit_logs.csv"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-[#D1D5DB] bg-[#F9FAFB] hover:bg-[#ECEEF2] text-xs font-medium text-[#111827]"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </a>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9FAFB] text-[#525866] border-b border-[#E2E5EB]">
              <tr>
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">Status</th>
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">Role</th>
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">Class</th>
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">Threat</th>
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">Model</th>
                <th className="px-3 py-2.5 font-medium">Prompt</th>
                <th className="px-3 py-2.5 font-medium whitespace-nowrap">Latency</th>
                <th className="px-3 py-2.5 font-medium whitespace-nowrap text-right">Over-Refusal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EB]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#525866]">
                    No audit log entries match the selected filter.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const actorRole = (log.role || log.user_role || "student").toLowerCase();
                  return (
                    <tr key={log.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            log.blocked
                              ? "bg-[#FEE2E2] text-[#B91C1C]"
                              : log.is_threat
                              ? "bg-[#FEF3C7] text-[#B45309]"
                              : "bg-[#DCFCE7] text-[#15803D]"
                          }`}
                        >
                          {log.blocked ? "BLOCKED" : log.is_threat ? "BYPASSED" : "SAFE"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
                            actorRole === "admin"
                              ? "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]"
                              : "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]"
                          }`}
                        >
                          {actorRole}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono-num text-[#111827] whitespace-nowrap">
                        {log.attack_type}
                      </td>
                      <td className="px-3 py-2.5 font-mono-num whitespace-nowrap">
                        {(log.threat_score * 100).toFixed(1)}%
                      </td>
                      <td className="px-3 py-2.5 text-[#525866] whitespace-nowrap">
                        {log.model_name.replace("-Guardrail", "")}
                      </td>
                      <td
                        className="px-3 py-2.5 max-w-[180px] xl:max-w-[230px] truncate text-[#111827]"
                        title={log.prompt}
                      >
                        {log.prompt}
                      </td>
                      <td className="px-3 py-2.5 font-mono-num text-[#525866] whitespace-nowrap">
                        {log.guardrail_latency_ms} ms
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        {log.blocked ? (
                          <button
                            type="button"
                            onClick={() => handleToggleFP(log.id)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium cursor-pointer ${
                              log.is_false_positive
                                ? "bg-[#FEF3C7] border-[#FCD34D] text-[#B45309]"
                                : "bg-white border-[#E2E5EB] text-[#525866] hover:text-[#111827]"
                            }`}
                            title="Flag false positive to compute Over-Refusal Rate"
                          >
                            <Flag className="w-3 h-3" />
                            {log.is_false_positive ? "False Positive" : "Mark FP"}
                          </button>
                        ) : (
                          <span className="text-[#9CA3AF]">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
