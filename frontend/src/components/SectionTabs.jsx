import React from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  { path: "/", label: "🏠 Home / Upload" },
  { path: "/dashboard", label: "📊 Dashboard" },
  { path: "/descriptive", label: "📋 Descriptive Stats" },
  { path: "/likert", label: "📈 Likert Analysis" },
  { path: "/demographic", label: "👥 Demographic" },
  { path: "/correlation", label: "🔗 Correlation" },
  { path: "/hypothesis", label: "🧪 Hypothesis Tests" },
  { path: "/regression", label: "📉 Regression" },
  { path: "/factor", label: "🔍 Factor Analysis" },
  { path: "/cluster", label: "🗂️ Cluster Analysis" },
  { path: "/ai-readiness", label: "🤖 AI Readiness" },
  { path: "/text-analysis", label: "💬 Text Analysis" },
];

export default function SectionTabs() {
  return (
    <nav className="py-4">
      <ul className="space-y-0.5">
        {navItems.map(({ path, label }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `block px-4 py-2.5 text-sm transition-colors duration-150 ${
                  isActive
                    ? "bg-teal-600 text-white font-semibold"
                    : "text-gray-300 hover:bg-navy-700 hover:text-white"
                }`
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
