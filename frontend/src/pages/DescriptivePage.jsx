import React, { useEffect, useState } from "react";
import { getDescriptive } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getBarChartConfig, getPieChartConfig } from "../utils/chartHelpers";

const SECTIONS = ["A", "B", "C", "D", "E"];

const EXPLANATION = {
  what: "Descriptive statistics show the frequency distribution of responses for every survey question, broken down by section.",
  findings:
    "Review response patterns, modal categories, and distribution shapes to understand how participants answered each question.",
  relevance:
    "Provides the foundational data summary required in the Results chapter of a PhD thesis before reporting inferential statistics.",
  academic:
    "Frequencies and percentages should be reported for all categorical survey items (APA 7th Edition; Pallant, 2020).",
};

export default function DescriptivePage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState("A");

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getDescriptive()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load descriptive data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view descriptive statistics." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const sections = data.sections || {};
  const sectionData = sections[activeSection] || [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">📋 Descriptive Statistics</h2>

      {/* Section Tabs */}
      <div className="flex gap-2 flex-wrap">
        {SECTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setActiveSection(s)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeSection === s
                ? "bg-navy-800 text-white shadow"
                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Section {s}
          </button>
        ))}
      </div>

      {sectionData.length === 0 ? (
        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
          No data available for Section {activeSection}.
        </div>
      ) : (
        <div className="space-y-8">
          {sectionData.map((item, idx) => {
            const labels = item.labels || Object.keys(item.frequencies || {});
            const values = item.values || Object.values(item.frequencies || {});
            const bar = getBarChartConfig(labels, values, item.question || item.column);
            const pie = getPieChartConfig(labels, values, item.question || item.column);

            return (
              <div key={idx} className="bg-white rounded-xl shadow-md p-5 border border-gray-100 space-y-4">
                <h3 className="font-semibold text-navy-900 text-sm">
                  {item.column}: {item.question || ""}
                </h3>

                {/* Frequency Table */}
                <div className="overflow-auto">
                  <table className="text-xs w-full border border-gray-200 rounded">
                    <thead className="bg-navy-900 text-white">
                      <tr>
                        <th className="px-3 py-2 text-left">Response</th>
                        <th className="px-3 py-2 text-right">Count</th>
                        <th className="px-3 py-2 text-right">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {labels.map((l, i) => {
                        const total = values.reduce((a, b) => a + b, 0);
                        return (
                          <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="px-3 py-1.5 text-gray-700">{l}</td>
                            <td className="px-3 py-1.5 text-right text-gray-700">{values[i]}</td>
                            <td className="px-3 py-1.5 text-right text-gray-500">
                              {total > 0 ? ((values[i] / total) * 100).toFixed(1) : 0}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <ChartCard data={bar.data} layout={bar.layout} height={300} />
                  <ChartCard data={pie.data} layout={pie.layout} height={300} />
                </div>
              </div>
            );
          })}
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
