import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000",
});

export const uploadCSV = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getDashboard = () => api.get("/api/analysis/dashboard");
export const getDescriptive = () => api.get("/api/analysis/descriptive");
export const getLikert = () => api.get("/api/analysis/likert");
export const getDemographic = (question, demographic) =>
  api.get("/api/analysis/demographic", { params: { question, demographic } });
export const getCorrelation = () => api.get("/api/analysis/correlation");
export const getHypothesis = () => api.get("/api/analysis/hypothesis");
export const getRegression = () => api.get("/api/analysis/regression");
export const getFactor = () => api.get("/api/analysis/factor");
export const getCluster = () => api.get("/api/analysis/cluster");
export const getAIReadiness = () => api.get("/api/analysis/ai-readiness");
export const getTextAnalysis = () => api.get("/api/analysis/text");

export const generateReport = () =>
  api.get("/api/report/generate", { responseType: "blob" });

export default api;
