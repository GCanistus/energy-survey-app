import React, { useEffect, useState } from "react";
import { getCluster } from "../utils/api";
import { useSurvey } from "../App";
import LoadingSpinner from "../components/LoadingSpinner";
import ChartCard from "../components/ChartCard";
import ExplanationBox from "../components/ExplanationBox";
import { getLineConfig, getScatterConfig } from "../utils/chartHelpers";

const CLUSTER_COLORS = [
  "#14b8a6", "#f97316", "#6366f1", "#ef4444", "#22c55e",
];

const EXPLANATION = {
  what: "K-means clustering groups respondents into distinct profiles based on their survey responses. PCA reduces dimensions to 2D for visualisation.",
  findings:
    "The elbow curve shows the optimal number of clusters (where inertia drops sharply). Each cluster represents a distinct household energy profile.",
  relevance:
    "Cluster profiles inform the PhD's typology of island community energy needs, enabling targeted policy recommendations.",
  academic:
    "K-means clustering on standardised survey data with PCA visualisation is a recognised approach to exploratory community profiling (Hair et al., 2019).",
};

export default function ClusterPage() {
  const { responseCount } = useSurvey();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!responseCount) return;
    setLoading(true);
    getCluster()
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.detail || "Failed to load cluster data.")
      )
      .finally(() => setLoading(false));
  }, [responseCount]);

  if (!responseCount)
    return (
      <NoDataMessage message="Please upload data first to view cluster analysis." />
    );
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  // Elbow curve
  const elbowK = data.elbow_k || [];
  const elbowInertia = data.elbow_inertia || [];
  const elbowChart = getLineConfig(elbowK, elbowInertia, "Elbow Curve", "Number of Clusters (k)", "Inertia");

  // PCA scatter with cluster coloring
  const pcaPoints = data.pca_points || [];
  const clusterLabels = data.cluster_labels || [];
  const uniqueClusters = [...new Set(clusterLabels)].sort();

  const scatterTraces = uniqueClusters.map((cid) => {
    const pts = pcaPoints.filter((_, i) => clusterLabels[i] === cid);
    return {
      type: "scatter",
      mode: "markers",
      name: `Cluster ${cid + 1}`,
      x: pts.map((p) => p[0]),
      y: pts.map((p) => p[1]),
      marker: {
        color: CLUSTER_COLORS[cid % CLUSTER_COLORS.length],
        size: 7,
        opacity: 0.7,
      },
    };
  });

  const scatterLayout = {
    paper_bgcolor: "white",
    plot_bgcolor: "white",
    title: { text: "PCA Cluster Visualisation (2D)", font: { size: 14 } },
    xaxis: { title: "PC1" },
    yaxis: { title: "PC2" },
    margin: { t: 50, r: 20, b: 60, l: 60 },
    legend: { orientation: "h", y: -0.2 },
  };

  const profiles = data.cluster_profiles || [];
  const profileKeys =
    profiles.length > 0
      ? Object.keys(profiles[0]).filter((k) => k !== "cluster")
      : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-navy-900">🗂️ Cluster Analysis</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {elbowK.length > 0 && (
          <ChartCard
            data={elbowChart.data}
            layout={elbowChart.layout}
            height={300}
          />
        )}
        {scatterTraces.length > 0 && (
          <ChartCard
            data={scatterTraces}
            layout={scatterLayout}
            height={300}
          />
        )}
      </div>

      {/* Cluster descriptions */}
      {data.cluster_descriptions && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.cluster_descriptions.map((d, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow-md p-4 border-l-4"
              style={{ borderColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }}
            >
              <h4
                className="font-semibold text-sm mb-1"
                style={{ color: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }}
              >
                {d.name || `Cluster ${i + 1}`}
              </h4>
              <p className="text-xs text-gray-600">{d.description}</p>
              {d.size != null && (
                <p className="text-xs text-gray-400 mt-2">
                  Size: <strong>{d.size}</strong> respondents
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Cluster profiles table */}
      {profiles.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <h3 className="font-semibold text-navy-900 mb-4 text-sm">
            Cluster Profiles — Mean Values
          </h3>
          <div className="overflow-auto">
            <table className="text-xs w-full border border-gray-200 rounded">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">Cluster</th>
                  {profileKeys.map((k) => (
                    <th key={k} className="px-3 py-2 text-right">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {profiles.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td
                      className="px-3 py-2 font-semibold"
                      style={{ color: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }}
                    >
                      Cluster {row.cluster ?? i + 1}
                    </td>
                    {profileKeys.map((k) => (
                      <td key={k} className="px-3 py-2 text-right text-gray-700">
                        {typeof row[k] === "number" ? row[k].toFixed(2) : row[k]}
                      </td>
                    ))}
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
