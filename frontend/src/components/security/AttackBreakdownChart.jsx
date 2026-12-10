import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function AttackBreakdownChart({ chartData }) {
  if (!chartData || chartData.length === 0) return null;

  return (
    <div className="bg-white border border-[#E2E5EB] rounded-lg p-5">
      <h2 className="text-xs font-semibold text-[#111827] mb-4">
        Detected Verdict Distribution (Benign vs Injection)
      </h2>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis dataKey="name" stroke="#525866" fontSize={11} />
            <YAxis stroke="#525866" fontSize={11} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                borderColor: "#E2E5EB",
                fontSize: "12px",
                borderRadius: "6px",
              }}
            />
            <Bar dataKey="count" fill="#1E40AF" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
