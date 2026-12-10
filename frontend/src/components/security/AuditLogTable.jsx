import { Download, Flag } from "lucide-react";
import { api } from "../../api/client";

export default function AuditLogTable({
  logs,
  blockedOnly,
  onChangeBlockedOnly,
  onToggleFP,
}) {
  return (
    <div className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E2E5EB] flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-semibold text-[#111827]">
          Security Audit Log ({logs.length})
        </h2>

        <div className="flex items-center gap-2">
          <select
            value={blockedOnly}
            onChange={(e) => onChangeBlockedOnly(e.target.value)}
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
                          onClick={() => onToggleFP(log.id)}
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
  );
}
