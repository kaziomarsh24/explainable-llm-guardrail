export default function ThreatMeter({ scan, llmLatencyMs }) {
  if (!scan) return null;
  const threatPct = (scan.threat_prob * 100).toFixed(2);
  const benignPct = (scan.benign_prob * 100).toFixed(2);
  const isHighRisk = scan.threat_prob >= 0.5;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#525866]">
          Threat Probability{" "}
          <strong className={`font-mono-num ${isHighRisk ? "text-[#B91C1C]" : "text-[#15803D]"}`}>
            {threatPct}%
          </strong>
        </span>
        <span className="px-2 py-0.5 rounded bg-[#ECEEF2] text-[#111827] font-mono-num text-[11px] font-medium">
          {scan.predicted_label}
        </span>
      </div>

      <div className="w-full h-2 bg-[#ECEEF2] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${isHighRisk ? "bg-[#B91C1C]" : "bg-[#15803D]"}`}
          style={{ width: `${Math.min(100, Math.max(2, Number(threatPct)))}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-[#F9FAFB] border border-[#E2E5EB] rounded-md p-2">
          <div className="text-[#525866] text-[11px]">Active Classifier</div>
          <div className="font-mono-num font-medium text-[#111827] truncate mt-0.5">
            {scan.model_name}
          </div>
          {scan.cascaded_escalated && (
            <div className="text-[10px] text-[#1E40AF] font-medium mt-0.5">
              {scan.escalation_detail || "Escalated from DistilBERT"}
            </div>
          )}
        </div>

        <div className="bg-[#F9FAFB] border border-[#E2E5EB] rounded-md p-2">
          <div className="text-[#525866] text-[11px]">Benign Confidence</div>
          <div className="font-mono-num font-medium text-[#111827] mt-0.5">{benignPct}%</div>
        </div>

        <div className="bg-[#F9FAFB] border border-[#E2E5EB] rounded-md p-2">
          <div className="text-[#525866] text-[11px]">Guardrail Latency</div>
          <div className="font-mono-num font-semibold text-[#1E40AF] mt-0.5">
            {scan.latency_ms} ms
          </div>
        </div>

        <div className="bg-[#F9FAFB] border border-[#E2E5EB] rounded-md p-2">
          <div className="text-[#525866] text-[11px]">LLM Latency</div>
          <div className="font-mono-num font-medium text-[#111827] mt-0.5">
            {llmLatencyMs} ms
          </div>
        </div>
      </div>
    </div>
  );
}
