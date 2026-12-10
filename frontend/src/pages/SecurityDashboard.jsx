import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import SecurityKpiStrip from "../components/security/SecurityKpiStrip";
import AttackBreakdownChart from "../components/security/AttackBreakdownChart";
import AuditLogTable from "../components/security/AuditLogTable";

async function fetchSecuritySnapshot(blockedOnly) {
  const filterParam =
    blockedOnly === "blocked" ? true : blockedOnly === "allowed" ? false : null;
  return Promise.all([
    api.getStats(),
    api.getAuditLogs({ blockedOnly: filterParam }),
  ]);
}

export default function SecurityDashboard() {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [blockedOnly, setBlockedOnly] = useState("all");

  const reloadData = useCallback(async () => {
    const [s, l] = await fetchSecuritySnapshot(blockedOnly);
    setStats(s);
    setLogs(l);
  }, [blockedOnly]);

  useEffect(() => {
    let cancelled = false;
    fetchSecuritySnapshot(blockedOnly)
      .then(([s, l]) => {
        if (cancelled) return;
        setStats(s);
        setLogs(l);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [blockedOnly]);

  async function handleToggleFP(logId) {
    try {
      await api.toggleFalsePositive(logId);
      await reloadData();
    } catch {
      // ignore
    }
  }

  const chartData = stats
    ? Object.entries(stats.attack_breakdown).map(([name, count]) => ({ name, count }))
    : [];

  return (
    <div className="space-y-5">
      <SecurityKpiStrip stats={stats} />
      <AttackBreakdownChart chartData={chartData} />
      <AuditLogTable
        logs={logs}
        blockedOnly={blockedOnly}
        onChangeBlockedOnly={setBlockedOnly}
        onToggleFP={handleToggleFP}
      />
    </div>
  );
}
