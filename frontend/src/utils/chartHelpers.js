// Standard color palette used across all charts
const TEAL_COLORS = [
  "#14b8a6",
  "#0d9488",
  "#0f766e",
  "#115e59",
  "#0891b2",
  "#0e7490",
  "#1d4ed8",
  "#2563eb",
  "#7c3aed",
  "#6d28d9",
];

const NAVY = "#0a1628";
const TEAL = "#14b8a6";

const baseLayout = {
  paper_bgcolor: "white",
  plot_bgcolor: "white",
  font: { family: "Inter, sans-serif", color: "#374151" },
  margin: { t: 50, r: 20, b: 60, l: 60 },
};

export function getBarChartConfig(labels, values, title) {
  return {
    data: [
      {
        type: "bar",
        x: labels,
        y: values,
        marker: { color: TEAL_COLORS.slice(0, labels.length) },
      },
    ],
    layout: {
      ...baseLayout,
      title: { text: title, font: { size: 14, color: NAVY } },
      xaxis: { tickangle: -30 },
      yaxis: { gridcolor: "#e5e7eb" },
    },
  };
}

export function getPieChartConfig(labels, values, title) {
  return {
    data: [
      {
        type: "pie",
        labels,
        values,
        marker: { colors: TEAL_COLORS },
        hole: 0.3,
        textinfo: "label+percent",
      },
    ],
    layout: {
      ...baseLayout,
      title: { text: title, font: { size: 14, color: NAVY } },
      showlegend: true,
      legend: { orientation: "v", x: 1.02, y: 0.5 },
    },
  };
}

export function getHeatmapConfig(z, x, y, title) {
  return {
    data: [
      {
        type: "heatmap",
        z,
        x,
        y,
        colorscale: [
          [0, "#f0fdf4"],
          [0.5, "#14b8a6"],
          [1, "#0a1628"],
        ],
        showscale: true,
        text: z.map((row) =>
          row.map((v) => (typeof v === "number" ? v.toFixed(2) : v))
        ),
        texttemplate: "%{text}",
        hovertemplate: "x: %{x}<br>y: %{y}<br>value: %{z:.3f}<extra></extra>",
      },
    ],
    layout: {
      ...baseLayout,
      title: { text: title, font: { size: 14, color: NAVY } },
      margin: { t: 60, r: 20, b: 120, l: 120 },
      xaxis: { tickangle: -45 },
    },
  };
}

/**
 * Diverging stacked bar chart for Likert data.
 * @param {Array<{label: string, counts: number[], options: string[]}>} data
 */
export function getDivergingBarConfig(data, title) {
  const DIVERGE_COLORS = [
    "#ef4444",
    "#f97316",
    "#6b7280",
    "#22c55e",
    "#14b8a6",
  ];
  if (!data || data.length === 0)
    return { data: [], layout: { ...baseLayout, title: { text: title } } };

  const options = data[0].options || [];
  const traces = options.map((opt, i) => ({
    type: "bar",
    name: opt,
    x: data.map((d) => d.counts[i] || 0),
    y: data.map((d) => d.label),
    orientation: "h",
    marker: { color: DIVERGE_COLORS[i % DIVERGE_COLORS.length] },
  }));

  return {
    data: traces,
    layout: {
      ...baseLayout,
      title: { text: title, font: { size: 14, color: NAVY } },
      barmode: "stack",
      margin: { t: 50, r: 20, b: 60, l: 200 },
      xaxis: { title: "Number of Responses" },
    },
  };
}

export function getScatterConfig(x, y, colors, title) {
  return {
    data: [
      {
        type: "scatter",
        mode: "markers",
        x,
        y,
        marker: {
          color: colors || TEAL,
          size: 8,
          opacity: 0.7,
          colorscale: "Teal",
          showscale: colors && typeof colors[0] === "number",
        },
      },
    ],
    layout: {
      ...baseLayout,
      title: { text: title, font: { size: 14, color: NAVY } },
    },
  };
}

export function getHistogramConfig(values, title) {
  return {
    data: [
      {
        type: "histogram",
        x: values,
        marker: { color: TEAL, opacity: 0.8 },
        nbinsx: 15,
      },
    ],
    layout: {
      ...baseLayout,
      title: { text: title, font: { size: 14, color: NAVY } },
      xaxis: { title: "Score" },
      yaxis: { title: "Count", gridcolor: "#e5e7eb" },
    },
  };
}

export function getLineConfig(x, y, title, xLabel = "x", yLabel = "y") {
  return {
    data: [
      {
        type: "scatter",
        mode: "lines+markers",
        x,
        y,
        line: { color: TEAL, width: 2 },
        marker: { color: NAVY, size: 7 },
      },
    ],
    layout: {
      ...baseLayout,
      title: { text: title, font: { size: 14, color: NAVY } },
      xaxis: { title: xLabel },
      yaxis: { title: yLabel, gridcolor: "#e5e7eb" },
    },
  };
}
