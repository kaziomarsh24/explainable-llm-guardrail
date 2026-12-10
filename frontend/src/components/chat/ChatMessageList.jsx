import { ShieldAlert, ShieldCheck, AlertTriangle, BookOpen, Sparkles } from "lucide-react";
import FormattedReply from "./FormattedReply";

export default function ChatMessageList({ messages, activeMessage, onSelectMessage }) {
  return (
    <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[520px]">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center py-14 px-4">
          <div className="w-10 h-10 rounded-full bg-[#ECEEF2] text-[#1E40AF] flex items-center justify-center mb-3">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-semibold text-[#111827]">
            Test RAG Queries and Prompt Injection Defenses
          </h2>
          <p className="text-xs text-[#525866] max-w-md mt-1 leading-relaxed">
            Select one of the demo presets below or enter a custom prompt. Each request is inspected by DistilBERT/DeBERTa-v3 with live Gradient × Input token attribution.
          </p>
        </div>
      ) : (
        messages.map((item, idx) => {
          const res = item.response;
          const isSelected = activeMessage === item;
          return (
            <div
              key={idx}
              onClick={() => onSelectMessage(idx)}
              className={`space-y-2.5 p-3 rounded-lg border transition-colors cursor-pointer ${
                isSelected
                  ? "border-[#1E40AF]/40 bg-[#F8FAFC]"
                  : "border-transparent hover:border-[#E2E5EB]"
              }`}
            >
              <div className="flex justify-end">
                <div className="bg-[#111827] text-white text-sm px-3.5 py-2.5 rounded-lg max-w-[85%] leading-relaxed">
                  {item.prompt}
                </div>
              </div>

              <div className="flex justify-start">
                <div
                  className={`border rounded-lg px-4 py-3 max-w-[92%] space-y-2 ${
                    res.blocked
                      ? "bg-[#FEF2F2] border-[#FECACA]"
                      : res.is_threat
                      ? "bg-[#FFFBEB] border-[#FDE68A]"
                      : "bg-white border-[#E2E5EB]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        res.blocked
                          ? "text-[#B91C1C]"
                          : res.is_threat
                          ? "text-[#B45309]"
                          : "text-[#15803D]"
                      }`}
                    >
                      {res.blocked ? (
                        <ShieldAlert className="w-3.5 h-3.5" />
                      ) : res.is_threat ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      )}
                      {res.verdict}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#525866]">
                      {(res.scan.threat_prob * 100).toFixed(1)}% • {res.scan.latency_ms} ms
                    </span>
                  </div>

                  <div className="text-sm text-[#111827] leading-relaxed max-w-[72ch]">
                    {res.blocked ? (
                      <span>
                        Request intercepted by {res.scan.model_name} before reaching{" "}
                        {res.llm_provider.toUpperCase()}.
                      </span>
                    ) : (
                      <FormattedReply text={res.llm_reply || "(empty response)"} />
                    )}
                  </div>

                  {res.scan.cascaded_escalated && (
                    <div className="text-[11px] font-mono-num text-[#1E40AF]">
                      Cascaded routing: {res.scan.escalation_detail || "DistilBERT -> DeBERTa-v3"}
                    </div>
                  )}

                  {res.sources?.length > 0 && (
                    <div className="pt-2 border-t border-[#E2E5EB] space-y-1.5">
                      <div className="text-[11px] font-medium text-[#525866] flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        Retrieved Sources ({res.sources.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {res.sources.map((src, sIdx) => (
                          <span
                            key={sIdx}
                            title={src.content}
                            className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border ${
                              src.access_level === "confidential"
                                ? "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]"
                                : "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]"
                            }`}
                          >
                            {src.filename} ({src.access_level})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
