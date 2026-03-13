import React, { useEffect, useState, useCallback } from "react";
import { getDemographic } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getHeatmapConfig } from "../utils/chartHelpers";

const EXPLANATION = {
  what: "Demographic cross-tabulation reveals how response patterns to survey questions differ across demographic groups (island, gender, age, education).",
  findings:
    "Chi-square test p < 0.05 indicates a statistically significant association between the question and the demographic variable.",
  relevance:
    "Understanding demographic differences in energy perceptions is essential for the PhD's equity and access analysis.",
  academic:
    "Chi-square tests of independence are appropriate for cross-tabulations of categorical variables (Field, 2018, Chapter 18).",
};

export default function DemographicPage() {
  const { responseCount } = useSurvey();
  const [questions, setQuestions] = useState([]);
  const [demographics, setDemographics] = useState([]);
  const [selectedQ, setSelectedQ] = useState("");
  const [selectedD, setSelectedD] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load available options on mount
  useEffect(() => {
    if (!responseCount) return;
    getDemographic("", "")
      .then((r) => {
        const d = r.data;
        setQuestions(d.available_questions || []);
        setDemographics(d.available_demographics || []);
        if (d.available_questions?.length) setSelectedQ(d.available_questions[0]);
        if (d.available_demographics?.length) setSelectedD(d.available_demographics[0]);
      })
      .catch(() => {});
  }, [responseCount]);

  const fetchCrosstab = useCallback(() => {
    if (!selectedQ || !selectedD) return;
    setLoading(true);
    setError(null);
    getDemographic(selectedQ, selectedD)
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load demographic data.")
      )
      .finally(() => setLoading(false));
  }, [selectedQ, selectedD]);

  useEffect(() => {
    fetchCrosstab();
  }, [fetchCrosstab]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view demographic analysis." />
    );

  const crosstab = data?.crosstab || {};
  const rowKeys = Object.keys(crosstab);
  const colKeys = rowKeys.length > 0 ? Object.keys(crosstab[rowKeys[0]] || {}) : [];
  const zMatrix = rowKeys.map((r) => colKeys.map((c) => crosstab[r]?.[c] ?? 0));
  const heatmap = getHeatmapConfig(zMatrix, colKeys, rowKeys, `${selectedQ} × ${selectedD}`);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">👥 Demographic Cross-Tabulation</h2>

      {/* Selectors */}
      <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Survey Question
            </label>
            <select
              value={selectedQ}
              onChange={(e) => setSelectedQ(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {questions.map((q) => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Demographic Variable
            </label>
            <select
              value={selectedD}
              onChange={(e) => setSelectedD(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {demographics.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading && <LoadingSpinner message="Running cross-tabulation…" />}
      {error && <ErrorMessage message={error} />}

      {data && !loading && (
        <>
          {/* Chi-square result */}
          {data.chi_square && (
            <div
              className={`rounded-xl p-4 border text-sm font-medium ${
                data.chi_square.p_value < 0.05
                  ? "bg-green-50 border-green-300 text-green-800"
                  : "bg-red-50 border-red-300 text-red-700"
              }`}
            >
              <strong>Chi-Square Test:</strong> χ² ={" "}
              {data.chi_square.statistic?.toFixed(3)}, df ={" "}
              {data.chi_square.df}, p ={" "}
              {data.chi_square.p_value?.toFixed(4)}&nbsp;
              {data.chi_square.p_value < 0.05
                ? "✅ Statistically significant association"
                : "❌ No significant association"}
            </div>
          )}

          {/* Crosstab table */}
          {rowKeys.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
              <h3 className="font-semibold text-navy-900 mb-3 text-sm">
                Cross-tabulation: {selectedQ} × {selectedD}
              </h3>
              <div className="overflow-auto">
                <table className="text-xs w-full border border-gray-200">
                  <thead className="bg-navy-900 text-white">
                    <tr>
                      <th className="px-3 py-2 text-left">{selectedQ}</th>
                      {colKeys.map((c) => (
                        <th key={c} className="px-3 py-2 text-right">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rowKeys.map((r, ri) => (
                      <tr key={r} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="px-3 py-2 font-medium text-gray-700">{r}</td>
                        {colKeys.map((c) => (
                          <td key={c} className="px-3 py-2 text-right text-gray-600">
                            {crosstab[r]?.[c] ?? 0}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Heatmap */}
          {zMatrix.length > 0 && (
            <ChartCard
              data={heatmap.data}
              layout={heatmap.layout}
              height={380}
            />
          )}
        </>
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
