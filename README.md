# Household Energy Survey Analyzer

> **PhD Research Tool** — *"Artificial Intelligence-Powered Renewable Energy Systems for Sustainable Development in Remote Island Communities"*

A full-stack web application that allows a researcher to upload a CSV file exported from an Excel survey, automatically detect and analyze all question types, and display interactive results with plain-English explanations suitable for academic PhD writing.

---

## Project Overview

This tool was purpose-built for a PhD research project studying remote island communities in Sri Lanka (Analaitivu, Delft, Eluvaitivu, Nainativu). The survey — **"HOUSEHOLD ENERGY SURVEY — Remote Island Communities, Sri Lanka"** — covers:

- **Section A** — Household & Demographic Information
- **Section B** — Current Electricity Access
- **Section C** — Energy Challenges (5-point Likert Scale)
- **Section D** — Awareness of Renewable Energy
- **Section E** — Technology Access and Readiness
- **Section F** — Open Feedback (Open-ended text)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Tailwind CSS + Plotly (react-plotly.js) |
| Backend | Python 3.10+ + FastAPI + Uvicorn |
| Analysis | pandas, numpy, scipy, scikit-learn, pingouin |
| PDF Export | ReportLab |
| Charts | Plotly (interactive, in-browser) |

---

## Project Structure

```
energy-survey-app/
├── README.md
├── .gitignore
├── backend/
│   ├── main.py                    # FastAPI app entry point (CORS, health check)
│   ├── requirements.txt           # Python dependencies
│   ├── routers/
│   │   ├── upload.py              # POST /api/upload — CSV upload & validation
│   │   └── analysis.py            # GET /api/analysis/* — 11 analysis endpoints
│   ├── services/
│   │   ├── data_loader.py         # CSV column validation
│   │   ├── descriptive.py         # Frequency tables, Likert stats, dashboard
│   │   ├── likert_analysis.py     # Cronbach's alpha, section stats
│   │   ├── demographic.py         # Cross-tabulation + chi-square
│   │   ├── correlation.py         # Spearman correlation matrix
│   │   ├── hypothesis_testing.py  # Chi-square, Mann-Whitney, Kruskal-Wallis
│   │   ├── regression.py          # Linear regression predictor importance
│   │   ├── factor_analysis.py     # PCA / Factor Analysis
│   │   ├── cluster_analysis.py    # K-means clustering with elbow method
│   │   ├── ai_readiness.py        # AI Readiness composite score (0–100)
│   │   ├── text_analysis.py       # Word frequency & theme analysis
│   │   └── report_generator.py    # ReportLab PDF report
│   └── sample_data/
│       └── sample_responses.csv   # 30 realistic sample responses
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    ├── public/index.html
    └── src/
        ├── App.jsx                # Router + SurveyContext + Layout
        ├── index.jsx
        ├── components/
        │   ├── Header.jsx
        │   ├── FileUpload.jsx     # Drag-and-drop CSV upload + preview
        │   ├── SectionTabs.jsx    # Left sidebar navigation
        │   ├── ChartCard.jsx
        │   ├── ExplanationBox.jsx # Plain-English PhD explanation boxes
        │   ├── ExportButton.jsx   # PDF report download
        │   └── LoadingSpinner.jsx
        ├── pages/                 # 12 analysis pages
        └── utils/
            ├── api.js             # axios API helpers
            └── chartHelpers.js    # Plotly config builders
```

---

## Installation

### Prerequisites
- Python 3.10 or higher
- Node.js 18 or higher

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`.
Swagger docs: `http://localhost:8000/docs`

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app will open at `http://localhost:3000`.

> **Note:** The frontend expects the backend at `http://localhost:8000` by default. To override, set the `REACT_APP_API_URL` environment variable before building/starting.

---

## CSV Format

The CSV file exported from Excel must have the following column headers (in any order):

```
ResponseID, A1_Island, A2_Gender, A3_AgeGroup, A4_Education, A5_Occupation,
B1_ElectricitySource, B2_HoursPerDay, B3_OutageFrequency, B4_ElectricityUses,
B5_MonthlyExpenditure, C1_HighCost, C2_UnreliableDaily, C3_UnreliableLivelihood,
C4_FuelAvailability, D1_AwareRenewable, D2_RenewableSuitable, D3_ReduceDiesel,
E1_Smartphone, E2_Internet, E3_MobileApps, E4_WillingAdopt, E5_TrainingInterest,
E6_BehaviorChange, F1_BiggestProblem, F2_DesiredImprovements
```

**Column value formats:**
- Likert columns (C1–C4, D2–D3, E3–E6): integers 1–5
- Yes/No columns (D1, E1, E2): `Yes` or `No`
- Multi-select column (B4): semicolon-separated values, e.g. `Lighting;Cooking;Refrigeration`
- Island options (A1): `Analaitivu`, `Delft`, `Eluvaitivu`, `Nainativu`

A sample CSV with 30 realistic responses is included at `backend/sample_data/sample_responses.csv`.

---

## Analysis Features

| # | Feature | Description |
|---|---------|-------------|
| 1 | **CSV Upload & Validation** | Drag-and-drop upload, column validation, 5-row preview |
| 2 | **Dashboard Overview** | Total respondents, island/gender/age breakdowns, key metrics |
| 3 | **Descriptive Statistics** | Frequency tables, bar & pie charts for all categorical and Likert items |
| 4 | **Likert Scale Analysis** | Section means, Cronbach's Alpha (α) with interpretation, diverging stacked bar |
| 5 | **Cross-Tabulation / Demographics** | Any question vs. any demographic, heatmap, chi-square test |
| 6 | **Correlation Analysis** | Spearman correlation matrix, significant pairs highlighted |
| 7 | **Hypothesis Testing** | Chi-square, Mann-Whitney U, Kruskal-Wallis with effect sizes |
| 8 | **Regression Analysis** | Linear regression predicting E4 (adoption willingness), predictor importance |
| 9 | **Factor Analysis / PCA** | Scree plot, component loadings, factor labeling |
| 10 | **Cluster Analysis** | K-means with elbow method, cluster profiles, 2D scatter |
| 11 | **AI Readiness Score** | Composite 0–100 index per respondent, breakdown by island/gender/age |
| 12 | **Text Analysis** | Word frequency, top keywords, theme categorization for F1/F2 |
| 13 | **PDF Report Export** | University-style ReportLab PDF covering all analysis sections |

---

## Screenshots

<!-- Add screenshots here after deployment -->

---

## License

MIT License — see [LICENSE](LICENSE) for details.

This project was developed as part of a PhD research program. If you use this tool in academic work, please cite appropriately.
