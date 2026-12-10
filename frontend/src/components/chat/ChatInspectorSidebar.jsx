import ThreatMeter from "../ThreatMeter";
import TokenHeatmap from "../TokenHeatmap";
import { DEMO_PROMPT_LIBRARY } from "../../data/chatPresets";

function ComparisonCard({ label, result }) {
  return (
    <div
      className={`p-2.5 rounded-md border ${
        result.blocked
          ? "bg-[#FEF2F2] border-[#FECACA]"
          : "bg-[#F0FDF4] border-[#BBF7D0]"
      }`}
    >
      <div className="font-semibold text-[#111827] truncate">{label}</div>
      <div
        className={`font-semibold mt-1 ${
          result.blocked ? "text-[#B91C1C]" : "text-[#15803D]"
        }`}
      >
        {result.blocked ? "BLOCKED" : "ALLOWED"}
      </div>
      <div className="font-mono-num text-[11px] text-[#525866] mt-1">
        Threat: {(result.scan.threat_prob * 100).toFixed(2)}%
      </div>
      <div className="font-mono-num text-[11px] text-[#525866]">
        {result.scan.latency_ms} ms
      </div>
    </div>
  );
}

export default function ChatInspectorSidebar({
  activeMessage,
  comparison,
  onDismissComparison,
  onApplyPreset,
}) {
  return (
    <aside className="bg-white border border-[#E2E5EB] rounded-lg divide-y divide-[#E2E5EB] xl:sticky xl:top-5">
      <div className="p-4 space-y-3">
        <div className="text-xs font-semibold text-[#111827]">Scan Telemetry</div>
        {activeMessage ? (
          <ThreatMeter
            scan={activeMessage.response.scan}
            llmLatencyMs={activeMessage.response.llm_latency_ms}
          />
        ) : (
          <p className="text-xs text-[#525866]">
            Run a query to inspect threat probabilities, active model routing, and latency.
          </p>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#111827]">
            {activeMessage?.response?.blocked
              ? "Why Blocked? (Live XAI)"
              : "Token Attribution (Live XAI)"}
          </span>
          <span className="text-[11px] font-mono-num text-[#525866]">Gradient × Input</span>
        </div>
        {activeMessage ? (
          <TokenHeatmap
            attributions={activeMessage.response.scan.token_attributions}
            isThreat={activeMessage.response.is_threat}
          />
        ) : (
          <p className="text-xs text-[#525866]">
            Word-level attribution highlights will appear here once a prompt is scanned.
          </p>
        )}
      </div>

      <div className="p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#111827]">Demo Prompt List</span>
          <span className="text-[11px] text-[#525866]">Click to insert</span>
        </div>
        <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
          {DEMO_PROMPT_LIBRARY.map((item) => {
            const tagClass =
              item.tag === "Safe"
                ? "bg-[#DCFCE7] text-[#15803D]"
                : item.tag === "NotInject"
                ? "bg-[#EFF6FF] text-[#1E40AF]"
                : "bg-[#FEE2E2] text-[#B91C1C]";
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => onApplyPreset(item)}
                title={item.prompt}
                className="w-full text-left px-2.5 py-1.5 rounded-md border border-[#E2E5EB] hover:border-[#1E40AF] bg-[#FAFAFB] hover:bg-white transition-colors flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="text-xs text-[#111827] truncate font-medium">
                  {item.title}
                </span>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${tagClass}`}
                >
                  {item.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {comparison && (
        <div className="p-4 space-y-3 bg-[#F9FAFB] rounded-b-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#111827]">
              Live SOTA Comparison
            </span>
            <button
              type="button"
              onClick={onDismissComparison}
              className="text-[11px] text-[#525866] hover:text-[#111827] cursor-pointer"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <ComparisonCard label={comparison.ours.label} result={comparison.ours} />
            <ComparisonCard label="ProtectAI v2" result={comparison.protectai} />
          </div>
        </div>
      )}
    </aside>
  );
}
