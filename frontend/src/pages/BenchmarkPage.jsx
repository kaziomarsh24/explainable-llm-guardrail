import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { api } from "../api/client";

export default function BenchmarkPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getSotaBenchmark()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-lg p-4 text-xs">
        {error}
      </div>
    );
  }

  if (!data) {
    return <div className="text-xs text-[#525866]">Loading official benchmark tables...</div>;
  }

  const shortName = (name) =>
    name === "ProtectAI-DeBERTa-v3-v2" ? "ProtectAI" : name;

  const slabsChartData = data.slabs_comparison.map((d) => ({
    ...d,
    shortModel: shortName(d.model),
  }));

  const notinjectChartData = data.notinject_comparison.map((d) => ({
    ...d,
    shortModel: shortName(d.model),
  }));

  const slabsOurs = data.slabs_comparison.find((m) => m.model === "DeBERTa-v3");
  const slabsSota = data.slabs_comparison.find((m) => m.model === "ProtectAI-DeBERTa-v3-v2");
  const notInjOurs = data.notinject_comparison.find((m) => m.model === "DeBERTa-v3");
  const notInjSota = data.notinject_comparison.find((m) => m.model === "ProtectAI-DeBERTa-v3-v2");

  return (
    <div className="space-y-5">
      {/* Headline Comparison Strip */}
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E2E5EB] rounded-lg p-5">
          <h2 className="text-xs font-semibold text-[#111827] mb-4">
            S-Labs OOD Accuracy & Macro F1 (%)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" debounce={50}>
              <BarChart data={slabsChartData} margin={{ top: 8, right: 16, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="shortModel" stroke="#525866" tick={{ fontSize: 10 }} interval={0} />
                <YAxis stroke="#525866" fontSize={11} domain={[60, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E5EB",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#1E40AF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="f1" name="F1 Score %" fill="#64748B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E2E5EB] rounded-lg p-5">
          <h2 className="text-xs font-semibold text-[#111827] mb-4">
            NotInject Hard-Benign Over-Refusal FPR % (Lower is Better)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" debounce={50}>
              <BarChart data={notinjectChartData} margin={{ top: 8, right: 16, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="shortModel" stroke="#525866" tick={{ fontSize: 10 }} interval={0} />
                <YAxis stroke="#525866" fontSize={11} domain={[0, 50]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E5EB",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="fpr_pct"
                  name="False Positive Rate %"
                  fill="#B91C1C"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Verified Metrics Table */}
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
              {data.slabs_comparison.map((row) => {
                const ni = data.notinject_comparison.find((x) => x.model === row.model);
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
    </div>
  );
}
