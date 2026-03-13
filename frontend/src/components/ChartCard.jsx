import React from "react";
import Plot from "react-plotly.js";

export default function ChartCard({ title, data, layout, height = 380 }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      {title && (
        <h3 className="text-sm font-semibold text-navy-900 mb-3">{title}</h3>
      )}
      <Plot
        data={data}
        layout={{ ...layout, autosize: true, height }}
        style={{ width: "100%" }}
        useResizeHandler
        config={{ displayModeBar: false, responsive: true }}
      />
    </div>
  );
}
