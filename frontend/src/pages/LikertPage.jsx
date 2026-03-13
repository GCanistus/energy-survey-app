import React, { useEffect, useState } from "react";
import { getLikert } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getDivergingBarConfig } from "../utils/chartHelpers";

const EXPLANATION = {
  what: "Likert analysis examines attitude/perception items on a 1–5 scale. The diverging stacked bar chart shows agreement/disagreement proportions, while Cronbach's Alpha measures scale reliability.",
  findings:
    "Items with high mean scores indicate strong agreement. Cronbach's Alpha > 0.7 suggests acceptable internal consistency.",
  relevance:
    "Likert scale analysis is central to quantifying community perceptions of energy access, barriers, and AI adoption readiness in the PhD thesis.",
  academic:
    "Cronbach's Alpha (Cronbach, 1951) is the standard measure of internal consistency. Values ≥ 0.70 are generally considered acceptable (Nunnally, 1978).",
};

function alphaColor(alpha) {
  if (alpha >= 0.9) return "text-green-600";
  if (alpha >= 0.7) return "text-teal-600";
  if (alpha >= 0.6) return "text-yellow-600";
  return "text-red-600";
}

function alphaLabel(alpha) {
  if (alpha >= 0.9) return "Excellent";
  if (alpha >= 0.8) return "Good";
  if (alpha >= 0.7) return "Acceptable";
  if (alpha >= 0.6) return "Questionable";
  return "Poor";
}

export default function LikertPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getLikert()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load Likert data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view Likert analysis." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const divergeChart = getDivergingBarConfig(
    data.diverging_data || [],
    "Likert Response Distribution"
  );

  const alphaGroups = data.cronbach_alpha || {};
  const meanScores = data.mean_scores || [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">📈 Likert Scale Analysis</h2>

      {/* Diverging bar chart */}
      <ChartCard
        title="Diverging Stacked Bar — Response Distributions"
        data={divergeChart.data}
        layout={divergeChart.layout}
        height={420}
      />

      {/* Cronbach's Alpha */}
      {Object.keys(alphaGroups).length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4">
            🔬 Cronbach&rsquo;s Alpha — Scale Reliability
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(alphaGroups).map(([group, alpha]) => (
              <div
                key={group}
                className="border border-gray-200 rounded-lg p-4 text-center"
              >
                <p className="text-xs text-gray-500 mb-1">{group}</p>
                <p className={`text-3xl font-bold ${alphaColor(alpha)}`}>
                  {typeof alpha === "number" ? alpha.toFixed(3) : alpha}
                </p>
                <p className={`text-xs font-semibold mt-1 ${alphaColor(alpha)}`}>
                  {typeof alpha === "number" ? alphaLabel(alpha) : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mean scores table */}
      {meanScores.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4">
            📊 Mean Scores per Item
          </h3>
          <div className="overflow-auto">
            <table className="text-sm w-full border border-gray-200 rounded">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">Column</th>
                  <th className="px-3 py-2 text-left">Question</th>
                  <th className="px-3 py-2 text-right">Mean</th>
                  <th className="px-3 py-2 text-right">Std Dev</th>
                  <th className="px-3 py-2 text-right">Median</th>
                </tr>
              </thead>
              <tbody>
                {meanScores.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-3 py-2 text-gray-700 font-mono text-xs">
                      {row.column}
                    </td>
                    <td className="px-3 py-2 text-gray-700">{row.question || "—"}</td>
                    <td className="px-3 py-2 text-right text-gray-800 font-semibold">
                      {typeof row.mean === "number" ? row.mean.toFixed(2) : row.mean}
                    </td>
                    <td className="px-3 py-2 text-right text-gray-500">
                      {typeof row.std === "number" ? row.std.toFixed(2) : row.std}
                    </td>
                    <td className="px-3 py-2 text-right text-gray-500">
                      {typeof row.median === "number" ? row.median.toFixed(2) : row.median}
                    </td>
                  </tr>
                ))}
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
