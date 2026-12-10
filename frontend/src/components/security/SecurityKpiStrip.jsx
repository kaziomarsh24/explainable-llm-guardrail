export default function SecurityKpiStrip({ stats }) {
  if (!stats) return null;

  return (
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
  );
}
