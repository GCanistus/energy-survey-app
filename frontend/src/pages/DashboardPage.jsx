import React, { useEffect, useState } from "react";
import { getDashboard } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import ExportButton from "../components/ExportButton";
import { getBarChartConfig, getPieChartConfig } from "../utils/chartHelpers";

const EXPLANATION = {
  what: "The dashboard provides a high-level overview of the survey dataset — respondent counts, island distribution, demographics, and key energy access metrics.",
  findings:
    "Understand the geographic and demographic composition of your sample before diving into deeper analysis.",
  relevance:
    "Essential for establishing the representativeness of the sample in the PhD thesis methodology chapter.",
  academic:
    "Descriptive overviews of sample composition should precede inferential analyses to allow readers to assess external validity (Field, 2018).",
};

export default function DashboardPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getDashboard()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load dashboard data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount) {
    return (
      <NoDataMessage message="Please upload a CSV file on the Home page to view the dashboard." />
    );
  }
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const islandChart = getBarChartConfig(
    data.island_counts?.labels || [],
    data.island_counts?.values || [],
    "Respondents by Island"
  );
  const genderChart = getPieChartConfig(
    data.gender_counts?.labels || [],
    data.gender_counts?.values || [],
    "Gender Distribution"
  );
  const ageChart = getBarChartConfig(
    data.age_counts?.labels || [],
    data.age_counts?.values || [],
    "Age Group Distribution"
  );

  const metrics = [
    { label: "Total Respondents", value: data.total_respondents ?? responseCount, icon: "👥" },
    { label: "Islands Covered", value: data.islands_count ?? "—", icon: "🏝️" },
    { label: "% With Electricity", value: data.pct_electricity != null ? `${data.pct_electricity.toFixed(1)}%` : "—", icon: "⚡" },
    { label: "Avg. Daily Energy Hours", value: data.avg_energy_hours != null ? `${data.avg_energy_hours.toFixed(1)} hrs` : "—", icon: "⏱️" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-navy-900">📊 Survey Dashboard</h2>
        <ExportButton />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="bg-white rounded-xl shadow-md p-4 border border-gray-100 text-center"
          >
            <div className="text-3xl mb-1">{m.icon}</div>
            <div className="text-2xl font-bold text-navy-800">{m.value}</div>
            <div className="text-xs text-gray-500 mt-1">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard data={islandChart.data} layout={islandChart.layout} />
        <ChartCard data={genderChart.data} layout={genderChart.layout} />
      </div>
      <ChartCard data={ageChart.data} layout={ageChart.layout} height={320} />

      <ExplanationBox explanation={EXPLANATION} />
    </div>
  );
}

function NoDataMessage({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
      <span className="text-5xl">📂</span>
      <p className="text-gray-600 font-medium max-w-sm">{message}</p>
    </div>
  );
}

function ErrorMessage({ message }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 text-sm">
      ⚠️ {message}
    </div>
  );
}
