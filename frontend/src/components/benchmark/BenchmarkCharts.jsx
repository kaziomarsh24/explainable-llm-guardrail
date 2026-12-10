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

const TOOLTIP_STYLE = {
  backgroundColor: "#FFFFFF",
  borderColor: "#E2E5EB",
  fontSize: "12px",
};

export default function BenchmarkCharts({ slabsChartData, notinjectChartData }) {
  return (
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
              <Tooltip contentStyle={TOOLTIP_STYLE} />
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
            <BarChart
              data={notinjectChartData}
              margin={{ top: 8, right: 16, left: -10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis dataKey="shortModel" stroke="#525866" tick={{ fontSize: 10 }} interval={0} />
              <YAxis stroke="#525866" fontSize={11} domain={[0, 50]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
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
  );
}
