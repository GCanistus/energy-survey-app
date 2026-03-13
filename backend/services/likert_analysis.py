import numpy as np
import pandas as pd

from services.data_loader import LIKERT_COLUMNS

SECTION_C = ["C1_HighCost", "C2_UnreliableDaily", "C3_UnreliableLivelihood", "C4_FuelAvailability"]
SECTION_D_LIKERT = ["D2_RenewableSuitable", "D3_ReduceDiesel"]
SECTION_E_LIKERT = ["E3_MobileApps", "E4_WillingAdopt", "E5_TrainingInterest", "E6_BehaviorChange"]


def compute_cronbach_alpha(df: pd.DataFrame, columns: list[str]) -> float | None:
    """Compute Cronbach's alpha for the given columns."""
    try:
        data = df[columns].apply(pd.to_numeric, errors="coerce").dropna()
        if data.shape[0] < 2 or data.shape[1] < 2:
            return None
        k = data.shape[1]
        item_variances = data.var(axis=0, ddof=1).sum()
        total_variance = data.sum(axis=1).var(ddof=1)
        if total_variance == 0:
            return None
        alpha = (k / (k - 1)) * (1 - item_variances / total_variance)
        return round(float(alpha), 4)
    except Exception:
        return None


def _alpha_interpretation(alpha: float | None) -> str:
    if alpha is None:
        return "Unable to compute"
    if alpha >= 0.9:
        return "Excellent internal consistency"
    if alpha >= 0.8:
        return "Good internal consistency"
    if alpha >= 0.7:
        return "Acceptable internal consistency"
    if alpha >= 0.6:
        return "Questionable internal consistency"
    if alpha >= 0.5:
        return "Poor internal consistency"
    return "Unacceptable internal consistency"


def _section_stats(df: pd.DataFrame, columns: list[str]) -> dict:
    cols_present = [c for c in columns if c in df.columns]
    items = {}
    for col in cols_present:
        vals = pd.to_numeric(df[col], errors="coerce").dropna()
        items[col] = {
            "mean": round(float(vals.mean()), 4) if not vals.empty else None,
            "std": round(float(vals.std()), 4) if not vals.empty else None,
            "n": int(vals.count()),
        }

    section_means = [v["mean"] for v in items.values() if v["mean"] is not None]
    section_mean = round(float(np.mean(section_means)), 4) if section_means else None
    alpha = compute_cronbach_alpha(df, cols_present)
    return {
        "items": items,
        "section_mean": section_mean,
        "cronbach_alpha": alpha,
        "alpha_interpretation": _alpha_interpretation(alpha),
    }


def _diverging_stacked_data(df: pd.DataFrame, columns: list[str]) -> list[dict]:
    """Return data suitable for a diverging stacked bar chart (1-5 Likert)."""
    rows = []
    for col in columns:
        if col not in df.columns:
            continue
        vals = pd.to_numeric(df[col], errors="coerce").dropna()
        total = len(vals)
        if total == 0:
            continue
        counts = {i: int((vals == i).sum()) for i in range(1, 6)}
        rows.append(
            {
                "item": col,
                "strongly_disagree": counts[1],
                "disagree": counts[2],
                "neutral": counts[3],
                "agree": counts[4],
                "strongly_agree": counts[5],
                "pct_strongly_disagree": round(counts[1] / total * 100, 1),
                "pct_disagree": round(counts[2] / total * 100, 1),
                "pct_neutral": round(counts[3] / total * 100, 1),
                "pct_agree": round(counts[4] / total * 100, 1),
                "pct_strongly_agree": round(counts[5] / total * 100, 1),
            }
        )
    return rows


def get_likert_analysis(df: pd.DataFrame) -> dict:
    try:
        section_c = _section_stats(df, SECTION_C)
        section_d = _section_stats(df, SECTION_D_LIKERT)
        section_e = _section_stats(df, SECTION_E_LIKERT)

        all_likert = [c for c in LIKERT_COLUMNS if c in df.columns]
        diverging = _diverging_stacked_data(df, all_likert)

        return {
            "section_c": section_c,
            "section_d_likert": section_d,
            "section_e": section_e,
            "diverging_bar_data": diverging,
            "explanation": (
                "Likert scale items were rated 1 (Strongly Disagree) to 5 (Strongly Agree). "
                "Cronbach's alpha measures internal consistency of each section. "
                f"Section C (Energy Challenges) alpha={section_c['cronbach_alpha']} – {section_c['alpha_interpretation']}. "
                f"Section E (Technology Adoption) alpha={section_e['cronbach_alpha']} – {section_e['alpha_interpretation']}."
            ),
        }
    except Exception as exc:
        return {"error": str(exc)}
