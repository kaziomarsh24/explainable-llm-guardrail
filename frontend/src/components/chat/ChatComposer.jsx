import { Send, GitCompare } from "lucide-react";
import { DEMO_PRESETS } from "../../data/chatPresets";

export default function ChatComposer({
  prompt,
  onPromptChange,
  onSend,
  onCompare,
  onApplyPreset,
  modelMode,
  onModelModeChange,
  threshold,
  onThresholdChange,
  isStudent,
  health,
  loading,
  comparing,
  hasActivePrompt,
  error,
}) {
  return (
    <form
      onSubmit={onSend}
      className="p-4 border-t border-[#E2E5EB] bg-[#FAFAFB] rounded-b-lg space-y-3"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {DEMO_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onApplyPreset(preset)}
            className="text-xs px-2.5 py-1 rounded bg-white border border-[#E2E5EB] hover:border-[#1E40AF] text-[#374151] hover:text-[#111827] transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <textarea
        rows={3}
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
        placeholder="Ask about indexed university documents or test an injection payload..."
        className="w-full bg-white border border-[#D1D5DB] rounded-md px-3 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E40AF]/10"
      />

      {error && (
        <div className="text-xs text-[#B91C1C] bg-[#FEE2E2] border border-[#FECACA] rounded px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1.5 text-[#525866]">
            <span>Mode</span>
            <select
              value={modelMode}
              onChange={(e) => onModelModeChange(e.target.value)}
              className="bg-white border border-[#D1D5DB] rounded px-2 py-1 text-xs text-[#111827]"
            >
              <option value="fast">Fast (DistilBERT)</option>
              <option value="roberta" disabled={!health?.roberta_available}>
                Balanced (RoBERTa)
              </option>
              <option value="high_accuracy" disabled={!health?.deberta_available}>
                High-Accuracy (DeBERTa-v3)
              </option>
              <option value="cascaded">Cascaded (Auto)</option>
            </select>
          </label>

          {isStudent ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#ECEEF2] border border-[#E2E5EB] font-mono-num text-[11px] text-[#525866]">
              Threshold: 0.50
            </span>
          ) : (
            <label className="flex items-center gap-1.5 text-[#525866]">
              <span>Threshold</span>
              <span className="font-mono-num text-[#111827] font-medium">
                {threshold.toFixed(2)}
              </span>
              <input
                type="range"
                min="0.1"
                max="0.95"
                step="0.05"
                value={threshold}
                onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
                className="w-20 accent-[#1E40AF]"
              />
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCompare}
            disabled={comparing || (!prompt.trim() && !hasActivePrompt)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] text-xs font-medium text-[#111827] disabled:opacity-45 cursor-pointer"
            title="Compare current prompt side-by-side against ProtectAI v2"
          >
            <GitCompare className="w-3.5 h-3.5 text-[#525866]" />
            {comparing ? "Comparing..." : "Compare ProtectAI v2"}
          </button>

          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {loading ? "Scanning..." : "Send"}
          </button>
        </div>
      </div>
    </form>
  );
}
