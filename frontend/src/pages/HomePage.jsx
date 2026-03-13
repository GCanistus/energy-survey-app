import React from "react";
import { useNavigate } from "react-router-dom";
import FileUpload from "../components/FileUpload";
import { useSurvey } from "../App";

export default function HomePage() {
  const navigate = useNavigate();
  const { responseCount } = useSurvey();

  const handleUploadSuccess = () => {
    setTimeout(() => navigate("/dashboard"), 800);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Hero */}
      <div className="bg-navy-900 text-white rounded-2xl p-8 shadow-xl">
        <h2 className="text-2xl font-bold mb-2">
          Household Energy Survey Analyzer
        </h2>
        <p className="text-teal-300 text-sm font-medium mb-4">
          PhD Research Tool · Remote Island Communities, Sri Lanka
        </p>
        <p className="text-gray-300 leading-relaxed">
          This tool provides a comprehensive statistical analysis platform for
          household energy survey data collected from remote island communities.
          Upload your CSV survey data to run descriptive statistics, Likert
          scale analysis, demographic cross-tabulations, correlation analysis,
          hypothesis testing, regression, factor analysis, cluster analysis,
          AI readiness scoring, and text analysis.
        </p>
      </div>

      {/* Upload card */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          📂 Upload Survey Data
        </h3>
        <FileUpload onSuccess={handleUploadSuccess} />
      </div>

      {/* Quick navigation if data already loaded */}
      {responseCount > 0 && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
          <p className="text-teal-800 font-medium mb-2">
            ✅ Data already loaded ({responseCount} responses)
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            Go to Dashboard →
          </button>
        </div>
      )}

      {/* Format instructions */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-navy-900 mb-3">
          📋 CSV Format Requirements
        </h3>
        <div className="space-y-3 text-sm text-gray-700">
          <p>
            Your CSV file should contain one row per survey respondent. The
            following column types are expected:
          </p>
          <ul className="list-disc list-inside space-y-1 text-gray-600">
            <li>
              <strong>Section A:</strong> Demographic information (island,
              gender, age, education)
            </li>
            <li>
              <strong>Section B:</strong> Current energy access and usage
              (multiple choice)
            </li>
            <li>
              <strong>Section C:</strong> Likert scale items (1–5 scale,
              perceptions / attitudes)
            </li>
            <li>
              <strong>Section D:</strong> AI & technology readiness items
              (1–5 scale)
            </li>
            <li>
              <strong>Section E:</strong> Open-ended text responses
            </li>
          </ul>
          <p className="text-gray-500 italic text-xs mt-2">
            The backend automatically detects column types. Ensure the first
            row contains column headers.
          </p>
        </div>
      </div>
    </div>
  );
}
