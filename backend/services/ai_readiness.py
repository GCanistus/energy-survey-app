import numpy as np
import pandas as pd


def _yn_to_numeric(series: pd.Series) -> pd.Series:
    return series.map({"Yes": 1, "No": 0})


def _normalize_likert(series: pd.Series, weight: float) -> pd.Series:
    """Map 1-5 Likert to 0-weight range."""
    numeric = pd.to_numeric(series, errors="coerce")
    return ((numeric - 1) / 4) * weight


def _score_histogram(scores: pd.Series, bins: int = 10) -> list[dict]:
    counts, edges = np.histogram(scores.dropna(), bins=bins, range=(0, 100))
    return [
        {"bin_start": round(float(edges[i]), 1), "bin_end": round(float(edges[i + 1]), 1), "count": int(counts[i])}
        for i in range(len(counts))
    ]


def _breakdown(df: pd.DataFrame, scores: pd.Series, group_col: str) -> dict:
    if group_col not in df.columns:
        return {}
    tmp = df[[group_col]].copy()
    tmp["score"] = scores
    grouped = tmp.groupby(group_col)["score"].mean().round(2)
    return {str(k): float(v) for k, v in grouped.items()}


def get_ai_readiness(df: pd.DataFrame) -> dict:
    try:
        score = pd.Series(0.0, index=df.index)

        # E1 Smartphone: Yes=10, No=0
        if "E1_Smartphone" in df.columns:
            score += _yn_to_numeric(df["E1_Smartphone"]).fillna(0) * 10

        # E2 Internet: Yes=10, No=0
        if "E2_Internet" in df.columns:
            score += _yn_to_numeric(df["E2_Internet"]).fillna(0) * 10

        # E3 Mobile apps comfort: 1-5 → 0-20
        if "E3_MobileApps" in df.columns:
            score += _normalize_likert(df["E3_MobileApps"], 20).fillna(0)

        # E4 Willing adopt: 1-5 → 0-20
        if "E4_WillingAdopt" in df.columns:
            score += _normalize_likert(df["E4_WillingAdopt"], 20).fillna(0)

        # E5 Training interest: 1-5 → 0-15
        if "E5_TrainingInterest" in df.columns:
            score += _normalize_likert(df["E5_TrainingInterest"], 15).fillna(0)

        # E6 Behavior change: 1-5 → 0-10
        if "E6_BehaviorChange" in df.columns:
            score += _normalize_likert(df["E6_BehaviorChange"], 10).fillna(0)

        # D1 Aware renewable: Yes=5, No=0
        if "D1_AwareRenewable" in df.columns:
            score += _yn_to_numeric(df["D1_AwareRenewable"]).fillna(0) * 5

        # D2 Renewable suitable: 1-5 → 0-5
        if "D2_RenewableSuitable" in df.columns:
            score += _normalize_likert(df["D2_RenewableSuitable"], 5).fillna(0)

        # D3 Reduce diesel: 1-5 → 0-5
        if "D3_ReduceDiesel" in df.columns:
            score += _normalize_likert(df["D3_ReduceDiesel"], 5).fillna(0)

        score = score.clip(0, 100).round(2)

        mean_score = float(score.mean())
        readiness_level = (
            "High" if mean_score >= 70
            else "Moderate" if mean_score >= 40
            else "Low"
        )

        per_respondent = []
        for idx, (row_idx, val) in enumerate(score.items()):
            rid = df.loc[row_idx, "ResponseID"] if "ResponseID" in df.columns else idx
            per_respondent.append({"ResponseID": str(rid), "score": float(val)})

        histogram = _score_histogram(score)
        by_island = _breakdown(df, score, "A1_Island")
        by_gender = _breakdown(df, score, "A2_Gender")
        by_age = _breakdown(df, score, "A3_AgeGroup")

        interpretation = (
            f"The mean AI Readiness Index is {round(mean_score, 2)}/100, indicating {readiness_level} readiness. "
            f"Scores range from {round(float(score.min()), 2)} to {round(float(score.max()), 2)}. "
            f"Higher scores reflect greater smartphone/internet access, mobile app comfort, willingness "
            f"to adopt technology, and awareness of renewable energy."
        )

        return {
            "mean_score": round(mean_score, 2),
            "std_score": round(float(score.std()), 2),
            "min_score": round(float(score.min()), 2),
            "max_score": round(float(score.max()), 2),
            "readiness_level": readiness_level,
            "per_respondent": per_respondent,
            "histogram": histogram,
            "by_island": by_island,
            "by_gender": by_gender,
            "by_age_group": by_age,
            "interpretation": interpretation,
        }
    except Exception as exc:
        return {"error": str(exc)}
