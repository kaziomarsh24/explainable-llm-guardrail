import { useEffect, useState } from "react";
import { api } from "../api/client";
import BenchmarkSummaryCards from "../components/benchmark/BenchmarkSummaryCards";
import BenchmarkCharts from "../components/benchmark/BenchmarkCharts";
import BenchmarkTable from "../components/benchmark/BenchmarkTable";

const shortName = (name) => (name === "ProtectAI-DeBERTa-v3-v2" ? "ProtectAI" : name);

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
      <BenchmarkSummaryCards
        slabsOurs={slabsOurs}
        slabsSota={slabsSota}
        notInjOurs={notInjOurs}
        notInjSota={notInjSota}
      />

      <BenchmarkCharts
        slabsChartData={slabsChartData}
        notinjectChartData={notinjectChartData}
      />

      <BenchmarkTable
        slabsComparison={data.slabs_comparison}
        notinjectComparison={data.notinject_comparison}
      />
    </div>
  );
}
