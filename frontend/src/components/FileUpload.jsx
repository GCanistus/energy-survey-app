import React, { useState, useRef, useCallback } from "react";
import { uploadCSV } from "../utils/api";
import { useSurvey } from "../App";

export default function FileUpload({ onSuccess }) {
  const { setResponseCount } = useSurvey();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback((f) => {
    if (!f || !f.name.endsWith(".csv")) {
      setError("Please select a valid CSV file.");
      return;
    }
    setFile(f);
    setError(null);
    setResult(null);

    // Build preview from first 5 rows
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split("\n").filter(Boolean).slice(0, 6);
      const rows = lines.map((l) => l.split(",").map((c) => c.trim().replace(/^"|"$/g, "")));
      setPreview(rows);
    };
    reader.readAsText(f);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files[0];
      handleFile(dropped);
    },
    [handleFile]
  );

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const response = await uploadCSV(file);
      const data = response.data;
      const rows = data.rows || data.row_count || data.shape?.[0] || "?";
      setResult({ rows });
      setResponseCount(rows);
      if (onSuccess) onSuccess(rows);
    } catch (err) {
      const msg =
        err.response?.data?.detail || err.message || "Upload failed.";
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
          dragging
            ? "border-teal-500 bg-teal-50"
            : "border-gray-300 bg-white hover:border-teal-400 hover:bg-teal-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <div className="text-4xl mb-3">📂</div>
        {file ? (
          <p className="font-semibold text-gray-800">{file.name}</p>
        ) : (
          <>
            <p className="font-semibold text-gray-700">
              Drag & drop your CSV file here
            </p>
            <p className="text-sm text-gray-400 mt-1">or click to browse</p>
          </>
        )}
      </div>

      {/* Action row */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="flex items-center gap-2 bg-navy-800 hover:bg-navy-700 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg shadow transition"
        >
          {uploading ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Uploading…
            </>
          ) : (
            "⬆ Upload & Analyze"
          )}
        </button>
        {file && !uploading && (
          <button
            onClick={() => { setFile(null); setPreview(null); setResult(null); }}
            className="text-sm text-gray-500 hover:text-red-500"
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* Success */}
      {result && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-300 text-green-800 rounded-lg p-3 text-sm">
          <span className="text-xl">✅</span>
          <span>
            Successfully loaded <strong>{result.rows}</strong> survey responses.
          </span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-300 text-red-700 rounded-lg p-3 text-sm">
          <span className="text-xl">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Preview table */}
      {preview && preview.length > 0 && (
        <div className="overflow-auto rounded-lg border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 px-3 py-1 bg-gray-50 border-b">
            Preview — first 5 rows
          </p>
          <table className="text-xs w-full">
            <thead className="bg-navy-900 text-white">
              <tr>
                {preview[0].map((h, i) => (
                  <th key={i} className="px-3 py-2 text-left font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.slice(1).map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-1.5 whitespace-nowrap text-gray-700">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
