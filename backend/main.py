from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import upload, analysis

app = FastAPI(
    title="Household Energy Survey Analyzer",
    description="API for analyzing household energy survey data from Sri Lankan islands",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for uploaded dataframe
app.state.dataframe = None

app.include_router(upload.router)
app.include_router(analysis.router)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "data_loaded": app.state.dataframe is not None,
        "rows": len(app.state.dataframe) if app.state.dataframe is not None else 0,
    }
