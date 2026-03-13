import React, { useEffect, useState } from "react";
import { getTextAnalysis } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getBarChartConfig } from "../utils/chartHelpers";

const EXPLANATION = {
  what: "Text analysis processes open-ended survey responses using NLP techniques to identify the most frequent keywords and recurring themes.",
  findings:
    "High-frequency words reveal dominant concerns. Theme categorisation groups responses into conceptual clusters (e.g., cost, reliability, environment).",
  relevance:
    "Qualitative text insights complement the PhD's quantitative findings, providing direct community voices to enrich the analysis.",
  academic:
    "Frequency-based text analysis and thematic coding of open-ended responses follow content analysis methodology (Krippendorff, 2019).",
};

export default function TextAnalysisPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("F1");

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getTextAnalysis()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load text analysis data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view text analysis." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const questions = data.questions || {};
  const questionKeys = Object.keys(questions);
  if (questionKeys.length > 0 && !questionKeys.includes(activeTab)) {
    // Reset tab if needed
  }
  const currentQ = questions[activeTab] || questions[questionKeys[0]] || {};
  const keywords = currentQ.top_keywords || currentQ.keywords || [];

  const wordFreqChart = getBarChartConfig(
    keywords.map((k) => k.word || k[0] || String(k)),
    keywords.map((k) => k.count || k[1] || 0),
    `Top Keywords — ${activeTab}`
  );

  const themes = data.themes || currentQ.themes || [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">💬 Text Analysis</h2>

      {/* Question tabs */}
      {questionKeys.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {questionKeys.map((k) => (
            <button
              key={k}
              onClick={() => setActiveTab(k)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === k
                  ? "bg-navy-800 text-white shadow"
                  : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      )}

      {/* Word frequency bar chart (word cloud proxy) */}
      {keywords.length > 0 ? (
        <ChartCard
          title={`Word Frequency Chart — Top ${keywords.length} Keywords`}
          data={wordFreqChart.data}
          layout={wordFreqChart.layout}
          height={380}
        />
      ) : (
        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
          No keyword data available for this question.
        </div>
      )}

      {/* Top keywords table */}
      {keywords.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4 text-sm">
            Top 10 Keywords — {activeTab}
          </h3>
          <div className="overflow-auto">
            <table className="text-sm w-full border border-gray-200 rounded">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">Rank</th>
                  <th className="px-3 py-2 text-left">Keyword</th>
                  <th className="px-3 py-2 text-right">Frequency</th>
                  <th className="px-3 py-2 text-right">% of Responses</th>
                </tr>
              </thead>
              <tbody>
                {keywords.slice(0, 10).map((k, i) => {
                  const word = k.word || k[0] || String(k);
                  const count = k.count || k[1] || 0;
                  return (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-3 py-2 text-gray-400 font-mono">{i + 1}</td>
                      <td className="px-3 py-2 font-medium text-gray-800">{word}</td>
                      <td className="px-3 py-2 text-right text-gray-700">{count}</td>
                      <td className="px-3 py-2 text-right text-gray-500">
                        {responseCount > 0
                          ? ((count / responseCount) * 100).toFixed(1)
                          : "—"}
                        %
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Theme categorisation */}
      {themes.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4 text-sm">
            🏷️ Theme Categorisation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {themes.map((t, i) => (
              <div
                key={i}
                className="border border-teal-100 rounded-lg p-4 bg-teal-50"
              >
                <h4 className="font-semibold text-teal-800 text-sm mb-1">
                  {t.theme || t.name}
                </h4>
                <p className="text-xs text-gray-600 mb-2">
                  {t.description || ""}
                </p>
                {t.keywords && (
                  <div className="flex flex-wrap gap-1">
                    {t.keywords.slice(0, 6).map((kw, j) => (
                      <span
                        key={j}
                        className="bg-teal-200 text-teal-800 text-xs px-2 py-0.5 rounded-full"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
                {t.count != null && (
                  <p className="text-xs text-gray-400 mt-2">
                    Mentions: <strong>{t.count}</strong>
                  </p>
                )}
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
