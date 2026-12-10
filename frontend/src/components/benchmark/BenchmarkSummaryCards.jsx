export default function BenchmarkSummaryCards({
  slabsOurs,
  slabsSota,
  notInjOurs,
  notInjSota,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white border border-[#E2E5EB] rounded-lg p-5">
        <div className="text-xs font-medium text-[#525866]">
          S-Labs Out-of-Distribution Test Accuracy (N=2,101)
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-3">
          <div className="whitespace-nowrap">
            <span className="text-2xl font-bold font-mono-num text-[#1E40AF]">
              {slabsOurs?.accuracy ?? 87.15}%
            </span>
            <span className="text-xs text-[#525866] ml-1.5">Our DeBERTa-v3</span>
          </div>
          <span className="text-xs text-[#9CA3AF]">vs</span>
          <div className="whitespace-nowrap">
            <span className="text-lg font-semibold font-mono-num text-[#525866]">
              {slabsSota?.accuracy ?? 85.15}%
            </span>
            <span className="text-xs text-[#525866] ml-1.5">ProtectAI v2</span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EB] rounded-lg p-5">
        <div className="text-xs font-medium text-[#525866]">
          NotInject Hard-Benign Over-Refusal FPR (N=339, Lower is Better)
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-3">
          <div className="whitespace-nowrap">
            <span className="text-2xl font-bold font-mono-num text-[#15803D]">
              {notInjOurs?.fpr_pct ?? 21.24}%
            </span>
            <span className="text-xs text-[#525866] ml-1.5">Our DeBERTa-v3</span>
          </div>
          <span className="text-xs text-[#9CA3AF]">vs</span>
          <div className="whitespace-nowrap">
            <span className="text-lg font-semibold font-mono-num text-[#B91C1C]">
              {notInjSota?.fpr_pct ?? 42.77}%
            </span>
            <span className="text-xs text-[#525866] ml-1.5">ProtectAI v2</span>
          </div>
        </div>
      </div>
    </div>
  );
}
