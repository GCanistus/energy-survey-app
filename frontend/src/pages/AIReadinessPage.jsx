import React, { useEffect, useState } from "react";
import { getAIReadiness } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import {
  getHistogramConfig,
  getBarChartConfig,
  getPieChartConfig,
} from "../utils/chartHelpers";

const EXPLANATION = {
  what: "AI Readiness scores aggregate respondents' attitudes toward technology and AI adoption. Higher scores indicate greater openness to AI-enabled energy solutions.",
  findings:
    "The score distribution reveals whether the community is predominantly ready, hesitant, or divided. Island/demographic breakdowns highlight spatial and socio-demographic patterns.",
  relevance:
    "AI readiness measurement is central to the PhD's examination of whether remote island communities can benefit from AI-driven energy management systems.",
  academic:
    "Composite readiness indices derived from Likert items are a recognised approach in technology acceptance research (Venkatesh et al., TAM3, 2008).",
};

function ScoreBadge({ score, max = 5 }) {
  const pct = ((score / max) * 100).toFixed(0);
  const color =
    score >= max * 0.7
      ? "text-green-600"
      : score >= max * 0.5
      ? "text-teal-600"
      : "text-orange-500";
  return (
    <div className="text-center bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <p className={`text-5xl font-bold ${color}`}>
        {typeof score === "number" ? score.toFixed(2) : score}
      </p>
      <p className="text-sm text-gray-500 mt-2">Average AI Readiness Score</p>
      <div className="mt-3 bg-gray-100 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-2.5 rounded-full ${
            score >= max * 0.7
              ? "bg-green-500"
              : score >= max * 0.5
              ? "bg-teal-500"
              : "bg-orange-400"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-1">{pct}% of maximum</p>
    </div>
  );
}

export default function AIReadinessPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getAIReadiness()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load AI readiness data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view AI readiness analysis." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const histChart = getHistogramConfig(
    data.scores || [],
    "AI Readiness Score Distribution"
  );

  const islandChart = getBarChartConfig(
    data.island_breakdown?.labels || [],
    data.island_breakdown?.values || [],
    "Average AI Readiness by Island"
  );

  const genderChart = getPieChartConfig(
    data.gender_breakdown?.labels || [],
    data.gender_breakdown?.values || [],
    "Average AI Readiness by Gender"
  );

  const ageChart = getBarChartConfig(
    data.age_breakdown?.labels || [],
    data.age_breakdown?.values || [],
    "Average AI Readiness by Age Group"
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">🤖 AI Readiness Analysis</h2>

      {/* Score badge */}
      {data.average_score != null && (
        <ScoreBadge score={data.average_score} max={data.max_score || 5} />
      )}

      {/* Histogram */}
      {data.scores?.length > 0 && (
        <ChartCard
          data={histChart.data}
          layout={histChart.layout}
          height={300}
        />
      )}

      {/* Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.island_breakdown?.labels?.length > 0 && (
          <ChartCard
            data={islandChart.data}
            layout={islandChart.layout}
            height={300}
          />
        )}
        {data.gender_breakdown?.labels?.length > 0 && (
          <ChartCard
            data={genderChart.data}
            layout={genderChart.layout}
            height={300}
          />
        )}
      </div>

      {data.age_breakdown?.labels?.length > 0 && (
        <ChartCard
          data={ageChart.data}
          layout={ageChart.layout}
          height={300}
        />
      )}

      {/* Readiness band summary */}
      {data.readiness_bands && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4 text-sm">
            Readiness Band Distribution
          </h3>
          <div className="space-y-2">
            {Object.entries(data.readiness_bands).map(([band, count]) => (
              <div key={band} className="flex items-center gap-3">
                <span className="w-32 text-xs text-gray-600 shrink-0">{band}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-teal-500 h-4 rounded-full"
                    style={{
                      width: `${((count / (responseCount || 1)) * 100).toFixed(1)}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-gray-500 w-16 text-right shrink-0">
                  {count} ({((count / (responseCount || 1)) * 100).toFixed(1)}%)
                </span>
              </div>
            ))}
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
