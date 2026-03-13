import React, { useEffect, useState } from "react";
import { getFactor } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getLineConfig } from "../utils/chartHelpers";

const EXPLANATION = {
  what: "Exploratory Factor Analysis (EFA) reduces many survey items into a smaller set of latent factors that explain common variance.",
  findings:
    "The scree plot shows eigenvalues; factors above the 'elbow' are retained. The loadings table shows which survey items load strongly onto each factor.",
  relevance:
    "EFA identifies the underlying dimensions of energy access perceptions (e.g., awareness, barriers, adoption intent) to build the PhD's conceptual framework.",
  academic:
    "EFA with principal axis factoring and Varimax rotation is standard practice for Likert-scale survey data (Hair et al., 2019).",
};

export default function FactorPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getFactor()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load factor analysis data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view factor analysis." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const eigenvalues = data.eigenvalues || [];
  const screeChart = getLineConfig(
    eigenvalues.map((_, i) => `Factor ${i + 1}`),
    eigenvalues,
    "Scree Plot — Eigenvalues",
    "Factor",
    "Eigenvalue"
  );
  // Eigenvalue = 1 reference line
  if (screeChart.data[0]) {
    screeChart.layout.shapes = [
      {
        type: "line",
        x0: 0,
        x1: eigenvalues.length - 1,
        y0: 1,
        y1: 1,
        line: { color: "#ef4444", dash: "dash", width: 1 },
      },
    ];
  }

  const loadingsTable = data.loadings || [];
  const factorNames = data.factor_names || [];
  const factors = data.factors || [];

  const factorCols =
    loadingsTable.length > 0
      ? Object.keys(loadingsTable[0]).filter((k) => k !== "variable")
      : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">🔍 Factor Analysis</h2>

      {/* Scree Plot */}
      {eigenvalues.length > 0 && (
        <ChartCard
          title="Scree Plot (red dashed line = eigenvalue 1)"
          data={screeChart.data}
          layout={screeChart.layout}
          height={340}
        />
      )}

      {/* Factor descriptions */}
      {factors.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {factors.map((f, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow-md p-4 border border-teal-100"
            >
              <h4 className="font-semibold text-teal-700 text-sm mb-1">
                {f.name || `Factor ${i + 1}`}
              </h4>
              <p className="text-xs text-gray-600">{f.description || ""}</p>
              {f.variance_explained != null && (
                <p className="text-xs text-gray-400 mt-2">
                  Variance explained:{" "}
                  <strong>{(f.variance_explained * 100).toFixed(1)}%</strong>
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Loadings table */}
      {loadingsTable.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4 text-sm">
            Factor Loadings (|loading| ≥ 0.4 highlighted)
          </h3>
          <div className="overflow-auto">
            <table className="text-xs w-full border border-gray-200 rounded">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">Variable</th>
                  {factorCols.map((fc) => (
                    <th key={fc} className="px-3 py-2 text-right">
                      {fc}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loadingsTable.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-3 py-2 text-gray-700 font-medium">
                      {row.variable}
                    </td>
                    {factorCols.map((fc) => {
                      const val = row[fc];
                      const strong = Math.abs(val) >= 0.4;
                      return (
                        <td
                          key={fc}
                          className={`px-3 py-2 text-right font-mono ${
                            strong
                              ? "font-bold text-teal-700 bg-teal-50"
                              : "text-gray-500"
                          }`}
                        >
                          {typeof val === "number" ? val.toFixed(3) : val ?? "—"}
                        </td>
                      );
                    })}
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
