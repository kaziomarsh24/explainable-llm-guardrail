import { ShieldAlert } from "lucide-react";
import TokenHeatmap from "../TokenHeatmap";

export default function QuarantineAlert({ quarantineAlert }) {
  if (!quarantineAlert) return null;

  return (
    <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-semibold text-[#7F1D1D]">
              Document Quarantined — Indirect Prompt Injection Blocked
            </h2>
            <p className="text-xs text-[#991B1B] mt-0.5">{quarantineAlert.message}</p>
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
  );
}
