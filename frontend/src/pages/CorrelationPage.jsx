import React, { useEffect, useState } from "react";
import { getCorrelation } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getHeatmapConfig } from "../utils/chartHelpers";

const EXPLANATION = {
  what: "Spearman rank correlation measures the strength and direction of monotonic relationships between Likert-scale and ordinal survey variables.",
  findings:
    "Correlations closer to ±1.0 indicate strong relationships. Only statistically significant pairs (p < 0.05) are highlighted in the table.",
  relevance:
    "Identifies which energy access attitudes and demographic factors are interrelated — supporting the PhD's structural equation or regression modeling.",
  academic:
    "Spearman's ρ is preferred over Pearson's r when data are ordinal or not normally distributed (Field, 2018).",
};

export default function CorrelationPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getCorrelation()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load correlation data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view correlation analysis." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const matrix = data.correlation_matrix || {};
  const labels = Object.keys(matrix);
  const zMatrix = labels.map((r) => labels.map((c) => matrix[r]?.[c] ?? 0));
  const heatmap = getHeatmapConfig(zMatrix, labels, labels, "Spearman Correlation Matrix");

  // Override colorscale for correlation (-1 to 1)
  if (heatmap.data[0]) {
    heatmap.data[0].colorscale = [
      [0, "#ef4444"],
      [0.5, "#f9fafb"],
      [1, "#14b8a6"],
    ];
    heatmap.data[0].zmin = -1;
    heatmap.data[0].zmax = 1;
  }

  const sigPairs = data.significant_pairs || [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">🔗 Spearman Correlation Analysis</h2>

      {labels.length > 0 && (
        <ChartCard
          title="Correlation Matrix Heatmap"
          data={heatmap.data}
          layout={heatmap.layout}
          height={500}
        />
      )}

      {/* Significant pairs table */}
      {sigPairs.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4 text-sm">
            ✅ Statistically Significant Correlations (p &lt; 0.05)
          </h3>
          <div className="overflow-auto">
            <table className="text-sm w-full border border-gray-200 rounded">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">Variable 1</th>
                  <th className="px-3 py-2 text-left">Variable 2</th>
                  <th className="px-3 py-2 text-right">ρ</th>
                  <th className="px-3 py-2 text-right">p-value</th>
                  <th className="px-3 py-2 text-left">Strength</th>
                </tr>
              </thead>
              <tbody>
                {sigPairs.map((pair, i) => {
                  const rho = pair.rho ?? pair.correlation ?? 0;
                  const strength =
                    Math.abs(rho) >= 0.7
                      ? "Strong"
                      : Math.abs(rho) >= 0.4
                      ? "Moderate"
                      : "Weak";
                  const color =
                    rho > 0
                      ? "text-teal-700"
                      : "text-red-600";
                  return (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-3 py-2 text-gray-700">{pair.var1}</td>
                      <td className="px-3 py-2 text-gray-700">{pair.var2}</td>
                      <td className={`px-3 py-2 text-right font-semibold ${color}`}>
                        {typeof rho === "number" ? rho.toFixed(3) : rho}
                      </td>
                      <td className="px-3 py-2 text-right text-gray-500">
                        {typeof pair.p_value === "number"
                          ? pair.p_value.toFixed(4)
                          : pair.p_value}
                      </td>
                      <td className="px-3 py-2 text-gray-600">{strength}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
