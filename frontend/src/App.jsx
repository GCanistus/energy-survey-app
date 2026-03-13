import React, { createContext, useContext, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Header from "./components/Header";
import SectionTabs from "./components/SectionTabs";

import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import DescriptivePage from "./pages/DescriptivePage";
import LikertPage from "./pages/LikertPage";
import DemographicPage from "./pages/DemographicPage";
import CorrelationPage from "./pages/CorrelationPage";
import HypothesisPage from "./pages/HypothesisPage";
import RegressionPage from "./pages/RegressionPage";
import FactorPage from "./pages/FactorPage";
import ClusterPage from "./pages/ClusterPage";
import AIReadinessPage from "./pages/AIReadinessPage";
import TextAnalysisPage from "./pages/TextAnalysisPage";

// ─── Survey Context ────────────────────────────────────────────────────────────
export const SurveyContext = createContext(null);

export function useSurvey() {
  return useContext(SurveyContext);
}

// ─── Layout ────────────────────────────────────────────────────────────────────
function Layout({ children, responseCount }) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header responseCount={responseCount} />
      <div className="flex flex-1">
        {!isHome && (
          <aside className="w-56 shrink-0 bg-navy-900 min-h-full">
            <SectionTabs />
          </aside>
        )}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [responseCount, setResponseCount] = useState(null);

  return (
    <SurveyContext.Provider value={{ responseCount, setResponseCount }}>
      <BrowserRouter>
        <AppRoutes responseCount={responseCount} />
      </BrowserRouter>
    </SurveyContext.Provider>
  );
}

function AppRoutes({ responseCount }) {
  return (
    <Layout responseCount={responseCount}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/descriptive" element={<DescriptivePage />} />
        <Route path="/likert" element={<LikertPage />} />
        <Route path="/demographic" element={<DemographicPage />} />
        <Route path="/correlation" element={<CorrelationPage />} />
        <Route path="/hypothesis" element={<HypothesisPage />} />
        <Route path="/regression" element={<RegressionPage />} />
        <Route path="/factor" element={<FactorPage />} />
        <Route path="/cluster" element={<ClusterPage />} />
        <Route path="/ai-readiness" element={<AIReadinessPage />} />
        <Route path="/text-analysis" element={<TextAnalysisPage />} />
      </Routes>
    </Layout>
  );
}
