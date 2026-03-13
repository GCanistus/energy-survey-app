import React from "react";

export default function Header({ responseCount }) {
  return (
    <header className="bg-navy-900 text-white shadow-lg">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold leading-tight">
            Household Energy Survey Analyzer
          </h1>
          <p className="text-xs text-teal-300 mt-0.5">
            Remote Island Communities, Sri Lanka — PhD Research Tool
          </p>
        </div>
        {responseCount !== null && responseCount > 0 && (
          <span className="bg-teal-600 text-white text-sm font-semibold px-3 py-1 rounded-full">
            {responseCount} responses loaded
          </span>
        )}
      </div>
    </header>
  );
}
