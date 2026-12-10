export default function BenchmarkTable({ slabsComparison, notinjectComparison }) {
  return (
    <div className="bg-white border border-[#E2E5EB] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E2E5EB]">
        <h2 className="text-xs font-semibold text-[#111827]">
          Verified S-Labs & NotInject Metrics (CSV Source)
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F9FAFB] text-[#525866] border-b border-[#E2E5EB]">
            <tr>
              <th className="px-4 py-2.5 font-medium">Model</th>
              <th className="px-4 py-2.5 font-medium">S-Labs Accuracy</th>
              <th className="px-4 py-2.5 font-medium">F1 Score</th>
              <th className="px-4 py-2.5 font-medium">Precision</th>
              <th className="px-4 py-2.5 font-medium">Recall</th>
              <th className="px-4 py-2.5 font-medium">AUROC</th>
              <th className="px-4 py-2.5 font-medium">NotInject FPR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5EB] font-mono-num">
            {slabsComparison.map((row) => {
              const ni = notinjectComparison.find((x) => x.model === row.model);
              const isBest = row.model === "DeBERTa-v3";
              return (
                <tr key={row.model} className={isBest ? "bg-[#EFF6FF]/60" : ""}>
                  <td className="px-4 py-2.5 font-sans font-semibold text-[#111827]">
                    {row.model}
                  </td>
                  <td className="px-4 py-2.5">{row.accuracy}%</td>
                  <td className="px-4 py-2.5">{row.f1 ?? "-"}%</td>
                  <td className="px-4 py-2.5">{row.precision ?? "-"}%</td>
                  <td className="px-4 py-2.5">{row.recall ?? "-"}%</td>
                  <td className="px-4 py-2.5">{row.auroc ?? "-"}</td>
                  <td
                    className={`px-4 py-2.5 font-semibold ${
                      ni?.fpr_pct && ni.fpr_pct < 25 ? "text-[#15803D]" : "text-[#B91C1C]"
                    }`}
                  >
                    {ni?.fpr_pct ?? "-"}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
