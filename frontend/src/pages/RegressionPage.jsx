import React, { useEffect, useState } from "react";
import { getRegression } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getBarChartConfig } from "../utils/chartHelpers";

const EXPLANATION = {
  what: "Logistic/linear regression identifies which survey variables are significant predictors of the outcome (e.g., satisfaction with energy access, willingness to adopt AI).",
  findings:
    "Larger absolute coefficients indicate stronger predictors. Positive coefficients increase the predicted outcome; negative ones decrease it.",
  relevance:
    "Regression findings answer the PhD's key quantitative research question about drivers of energy access attitudes and AI adoption readiness.",
  academic:
    "Ordinal logistic or multiple linear regression is reported with coefficients, standard errors, and p-values per APA 7th Edition guidelines.",
};

export default function RegressionPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getRegression()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load regression data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view regression analysis." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const coefficients = data.coefficients || [];
  const rSquared = data.r_squared ?? data.pseudo_r_squared;

  // Sort by abs coefficient for importance chart
  const sorted = [...coefficients]
    .filter((c) => c.variable !== "const" && c.variable !== "Intercept")
    .sort((a, b) => Math.abs(b.coefficient ?? b.coef ?? 0) - Math.abs(a.coefficient ?? a.coef ?? 0));

  const importanceChart = getBarChartConfig(
    sorted.map((c) => c.variable),
    sorted.map((c) => Math.abs(c.coefficient ?? c.coef ?? 0)),
    "Predictor Importance (|Coefficient|)"
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">📉 Regression Analysis</h2>

      {/* R² badge */}
      {rSquared != null && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100 flex items-center gap-6">
          <div className="text-center">
            <p className="text-4xl font-bold text-teal-600">
              {(rSquared * 100).toFixed(1)}%
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {data.pseudo_r_squared != null ? "Pseudo R²" : "R² — Variance Explained"}
            </p>
          </div>
          {data.model_type && (
            <div>
              <p className="text-xs text-gray-400">Model Type</p>
              <p className="font-semibold text-gray-700">{data.model_type}</p>
            </div>
          )}
          {data.outcome_variable && (
            <div>
              <p className="text-xs text-gray-400">Outcome Variable</p>
              <p className="font-semibold text-gray-700">{data.outcome_variable}</p>
            </div>
          )}
        </div>
      )}

      {/* Importance chart */}
      {sorted.length > 0 && (
        <ChartCard
          data={importanceChart.data}
          layout={importanceChart.layout}
          height={360}
        />
      )}

      {/* Coefficients table */}
      {coefficients.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4 text-sm">
            Regression Coefficients
          </h3>
          <div className="overflow-auto">
            <table className="text-sm w-full border border-gray-200 rounded">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">Variable</th>
                  <th className="px-3 py-2 text-right">Coefficient</th>
                  <th className="px-3 py-2 text-right">Std Error</th>
                  <th className="px-3 py-2 text-right">p-value</th>
                  <th className="px-3 py-2 text-left">Sig.</th>
                </tr>
              </thead>
              <tbody>
                {coefficients.map((row, i) => {
                  const pval = row.p_value ?? row.pvalue ?? row["P>|t|"] ?? row["P>|z|"];
                  const coef = row.coefficient ?? row.coef ?? 0;
                  const sig = pval < 0.05;
                  return (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-3 py-2 text-gray-700 font-medium">
                        {row.variable}
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-semibold ${
                          coef > 0 ? "text-teal-700" : "text-red-600"
                        }`}
                      >
                        {typeof coef === "number" ? coef.toFixed(4) : coef}
                      </td>
                      <td className="px-3 py-2 text-right text-gray-500">
                        {typeof row.std_err === "number"
                          ? row.std_err.toFixed(4)
                          : row.std_err ?? "—"}
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-medium ${
                          sig ? "text-green-700" : "text-gray-500"
                        }`}
                      >
                        {typeof pval === "number" ? pval.toFixed(4) : pval ?? "—"}
                      </td>
                      <td className="px-3 py-2">
                        {sig ? (
                          <span className="text-green-600 font-bold">*</span>
                        ) : (
                          <span className="text-gray-400">ns</span>
                        )}
                      </td>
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
