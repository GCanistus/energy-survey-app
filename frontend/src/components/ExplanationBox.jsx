import React from "react";

export default function ExplanationBox({ explanation }) {
  if (!explanation) return null;

  return (
    <div className="bg-teal-50 border border-teal-200 rounded-xl p-5 space-y-3 text-sm">
      {explanation.what && (
        <div>
          <h4 className="font-semibold text-teal-800 mb-1">
            📌 What this analysis shows
          </h4>
          <p className="text-gray-700">{explanation.what}</p>
        </div>
      )}
      {explanation.findings && (
        <div>
          <h4 className="font-semibold text-teal-800 mb-1">🔑 Key findings</h4>
          <p className="text-gray-700">{explanation.findings}</p>
        </div>
      )}
      {explanation.relevance && (
        <div>
          <h4 className="font-semibold text-teal-800 mb-1">🎓 PhD relevance</h4>
          <p className="text-gray-700">{explanation.relevance}</p>
        </div>
      )}
      {explanation.academic && (
        <div className="border-t border-teal-200 pt-3">
          <h4 className="font-semibold text-teal-800 mb-1">
            📝 Academic note
          </h4>
          <p className="text-gray-600 italic">{explanation.academic}</p>
        </div>
      )}
    </div>
  );
}
