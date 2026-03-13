import io

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse

from services import (
    ai_readiness,
    cluster_analysis,
    correlation,
    demographic as demographic_svc,
    descriptive,
    factor_analysis,
    hypothesis_testing,
    likert_analysis,
    regression,
    report_generator,
    text_analysis,
)

router = APIRouter()


def _require_df(request: Request):
    df = request.app.state.dataframe
    if df is None:
        raise HTTPException(status_code=400, detail="No data loaded. Please upload a CSV first.")
    return df


@router.get("/api/analysis/descriptive")
def get_descriptive(request: Request):
    df = _require_df(request)
    return descriptive.get_descriptive_stats(df)


@router.get("/api/analysis/likert")
def get_likert(request: Request):
    df = _require_df(request)
    return likert_analysis.get_likert_analysis(df)


@router.get("/api/analysis/demographic")
def get_demographic(
    request: Request,
    question: str = "A1_Island",
    demographic: str = "A2_Gender",
):
    df = _require_df(request)
    return demographic_svc.get_cross_tabulation(df, question, demographic)


@router.get("/api/analysis/correlation")
def get_correlation(request: Request):
    df = _require_df(request)
    return correlation.get_correlation_analysis(df)


@router.get("/api/analysis/hypothesis")
def get_hypothesis(request: Request):
    df = _require_df(request)
    return hypothesis_testing.get_hypothesis_tests(df)


@router.get("/api/analysis/regression")
def get_regression(request: Request):
    df = _require_df(request)
    return regression.get_regression_analysis(df)


@router.get("/api/analysis/factor")
def get_factor(request: Request):
    df = _require_df(request)
    return factor_analysis.get_factor_analysis(df)


@router.get("/api/analysis/cluster")
def get_cluster(request: Request):
    df = _require_df(request)
    return cluster_analysis.get_cluster_analysis(df)


@router.get("/api/analysis/ai-readiness")
def get_ai_readiness(request: Request):
    df = _require_df(request)
    return ai_readiness.get_ai_readiness(df)


@router.get("/api/analysis/text")
def get_text(request: Request):
    df = _require_df(request)
    return text_analysis.get_text_analysis(df)


@router.get("/api/analysis/dashboard")
def get_dashboard(request: Request):
    df = _require_df(request)
    return descriptive.get_dashboard_summary(df)


@router.get("/api/report/generate")
def generate_report(request: Request):
    df = _require_df(request)
    pdf_bytes = report_generator.generate_pdf_report(df)
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=energy_survey_report.pdf"},
    )
