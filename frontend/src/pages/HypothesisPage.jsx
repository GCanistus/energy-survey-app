import React, { useEffect, useState } from "react";
import { getHypothesis } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ExplanationBox from "../components/ExplanationBox";

const EXPLANATION = {
  what: "Hypothesis tests check whether observed differences between groups are statistically significant or likely due to chance.",
  findings:
    "Green cards (p < 0.05) indicate significant differences. Chi-square tests categorical associations; Mann-Whitney and Kruskal-Wallis test ordinal/continuous differences between groups.",
  relevance:
    "Hypothesis testing is required to answer the PhD research questions about whether energy access and perceptions differ across islands, genders, or age groups.",
  academic:
    "Non-parametric tests (Mann-Whitney U, Kruskal-Wallis H) are used because Likert responses and energy variables are unlikely to be normally distributed (Pallant, 2020).",
};

function TestCard({ result }) {
  const sig = result.p_value < 0.05;
  return (
    <div
      className={`rounded-xl border p-5 space-y-2 ${
        sig
          ? "bg-green-50 border-green-300"
          : "bg-red-50 border-red-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-sm text-navy-900">
          {result.test_name}
        </span>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            sig
              ? "bg-green-200 text-green-800"
              : "bg-red-200 text-red-800"
          }`}
        >
          {sig ? "Significant" : "Not Significant"}
        </span>
      </div>
      <p className="text-xs text-gray-600">
        <strong>Variables:</strong>{" "}
        {Array.isArray(result.variables)
          ? result.variables.join(" × ")
          : result.variables}
      </p>
      <div className="grid grid-cols-3 gap-3 text-center mt-2">
        <div>
          <p className="text-xs text-gray-500">Test Statistic</p>
          <p className="font-bold text-navy-800">
            {typeof result.statistic === "number"
              ? result.statistic.toFixed(3)
              : result.statistic ?? "—"}
          </p>
        </div>
        {result.df !== undefined && (
          <div>
            <p className="text-xs text-gray-500">df</p>
            <p className="font-bold text-navy-800">{result.df}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-500">p-value</p>
          <p
            className={`font-bold ${
              sig ? "text-green-700" : "text-red-700"
            }`}
          >
            {typeof result.p_value === "number"
              ? result.p_value.toFixed(4)
              : result.p_value}
          </p>
        </div>
      </div>
      {result.interpretation && (
        <p className="text-xs text-gray-700 border-t border-gray-200 pt-2 mt-2 italic">
          {result.interpretation}
        </p>
      )}
    </div>
  );
}

export default function HypothesisPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getHypothesis()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load hypothesis data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view hypothesis testing." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const results = data.results || [];
  const chiSquare = results.filter((r) => r.test_name?.toLowerCase().includes("chi"));
  const mannWhitney = results.filter((r) =>
    r.test_name?.toLowerCase().includes("mann")
  );
  const kruskal = results.filter((r) =>
    r.test_name?.toLowerCase().includes("kruskal")
  );
  const other = results.filter(
    (r) =>
      !r.test_name?.toLowerCase().includes("chi") &&
      !r.test_name?.toLowerCase().includes("mann") &&
      !r.test_name?.toLowerCase().includes("kruskal")
  );

  const renderGroup = (title, items) =>
    items.length > 0 && (
      <div key={title}>
        <h3 className="text-base font-semibold text-navy-800 mb-3">{title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((r, i) => (
            <TestCard key={i} result={r} />
          ))}
        </div>
      </div>
    );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">🧪 Hypothesis Testing</h2>

      {results.length === 0 ? (
        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
          No hypothesis test results available.
        </div>
      ) : (
        <div className="space-y-8">
          {renderGroup("Chi-Square Tests", chiSquare)}
          {renderGroup("Mann-Whitney U Tests", mannWhitney)}
          {renderGroup("Kruskal-Wallis Tests", kruskal)}
          {renderGroup("Other Tests", other)}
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
