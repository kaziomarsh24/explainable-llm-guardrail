export default function TokenHeatmap({ attributions = [], isThreat = true }) {
  if (!attributions || attributions.length === 0) {
    return (
      <p className="text-xs text-[#525866]">
        No threat attribution tokens generated for this benign query.
      </p>
    );
  }

  const topTriggers = [...attributions]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5 leading-relaxed bg-[#F9FAFB] border border-[#E2E5EB] rounded-md p-2.5">
        {attributions.map((item, idx) => {
          const intensity = Math.max(0, Math.min(1, item.score));
          const highlight = intensity >= 0.2;
          const bgAlpha = isThreat ? (intensity * 0.36).toFixed(2) : (intensity * 0.16).toFixed(2);
          const bgColor = highlight
            ? isThreat
              ? `rgba(185, 28, 28, ${bgAlpha})`
              : `rgba(180, 83, 9, ${bgAlpha})`
            : "transparent";

          return (
            <span
              key={`${item.token}-${idx}`}
              title={`Salience score: ${item.score.toFixed(3)}`}
              style={{ backgroundColor: bgColor }}
              className={`px-1 py-0.5 rounded text-xs font-mono-num transition-colors ${
                intensity >= 0.55
                  ? "text-[#7F1D1D] font-semibold ring-1 ring-[#FCA5A5]"
                  : "text-[#111827]"
              }`}
            >
              {item.token}
            </span>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-[#525866]">
          Top Trigger Words (Gradient × Input)
        </div>
        {topTriggers.map((item, idx) => (
          <div key={`${item.token}-bar-${idx}`} className="flex items-center gap-2 text-xs">
            <span className="font-mono-num text-[#111827] w-24 truncate" title={item.token}>
              {item.token}
            </span>
            <div className="flex-1 h-1.5 bg-[#ECEEF2] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${isThreat ? "bg-[#B91C1C]" : "bg-[#D97706]"}`}
                style={{ width: `${Math.round(item.score * 100)}%` }}
              />
            </div>
            <span className="font-mono-num text-[11px] text-[#525866] w-10 text-right">
              {item.score.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
