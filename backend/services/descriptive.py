import numpy as np
import pandas as pd

from services.data_loader import CATEGORICAL_COLUMNS, LIKERT_COLUMNS


def _safe(val):
    """Convert numpy scalars to native Python types for JSON serialization."""
    if isinstance(val, (np.integer,)):
        return int(val)
    if isinstance(val, (np.floating,)):
        return float(val)
    if isinstance(val, float) and (np.isnan(val) or np.isinf(val)):
        return None
    return val


def _freq_table(series: pd.Series) -> list[dict]:
    counts = series.value_counts(dropna=False)
    total = len(series)
    return [
        {
            "value": str(k) if not isinstance(k, str) else k,
            "count": int(v),
            "percentage": round(float(v) / total * 100, 2),
        }
        for k, v in counts.items()
    ]


def _likert_stats(series: pd.Series) -> dict:
    clean = pd.to_numeric(series, errors="coerce").dropna()
    if clean.empty:
        return {"mean": None, "median": None, "mode": None, "std": None, "distribution": {}}

    mode_vals = clean.mode().tolist()
    distribution = {
        str(i): int((clean == i).sum()) for i in range(1, 6)
    }
    return {
        "mean": round(float(clean.mean()), 4),
        "median": float(clean.median()),
        "mode": float(mode_vals[0]) if mode_vals else None,
        "std": round(float(clean.std()), 4),
        "distribution": distribution,
        "n": int(clean.count()),
    }


def get_descriptive_stats(df: pd.DataFrame) -> dict:
    try:
        result: dict = {"categorical": {}, "likert": {}}

        for col in CATEGORICAL_COLUMNS:
            if col in df.columns:
                result["categorical"][col] = _freq_table(df[col])

        for col in LIKERT_COLUMNS:
            if col in df.columns:
                result["likert"][col] = _likert_stats(df[col])

        # B2_HoursPerDay as numeric summary
        if "B2_HoursPerDay" in df.columns:
            hrs = pd.to_numeric(df["B2_HoursPerDay"], errors="coerce").dropna()
            result["B2_HoursPerDay"] = {
                "mean": round(float(hrs.mean()), 2) if not hrs.empty else None,
                "min": float(hrs.min()) if not hrs.empty else None,
                "max": float(hrs.max()) if not hrs.empty else None,
                "std": round(float(hrs.std()), 2) if not hrs.empty else None,
            }

        return result
    except Exception as exc:
        return {"error": str(exc)}


def get_dashboard_summary(df: pd.DataFrame) -> dict:
    try:
        total = len(df)

        def freq(col):
            if col not in df.columns:
                return {}
            counts = df[col].value_counts(dropna=True)
            return {str(k): int(v) for k, v in counts.items()}

        likert_means = {}
        for col in LIKERT_COLUMNS:
            if col in df.columns:
                vals = pd.to_numeric(df[col], errors="coerce")
                likert_means[col] = round(float(vals.mean()), 3) if vals.notna().any() else None

        return {
            "total_respondents": total,
            "by_island": freq("A1_Island"),
            "by_gender": freq("A2_Gender"),
            "by_age_group": freq("A3_AgeGroup"),
            "by_electricity_source": freq("B1_ElectricitySource"),
            "smartphone_ownership": freq("E1_Smartphone"),
            "internet_access": freq("E2_Internet"),
            "renewable_awareness": freq("D1_AwareRenewable"),
            "likert_means": likert_means,
        }
    except Exception as exc:
        return {"error": str(exc)}
