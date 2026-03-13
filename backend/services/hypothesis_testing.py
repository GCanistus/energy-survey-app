import numpy as np
import pandas as pd
from scipy.stats import chi2_contingency, kruskal, mannwhitneyu


def _cramers_v(contingency_table) -> float:
    """Compute Cramér's V effect size from a contingency table."""
    chi2, _, _, _ = chi2_contingency(contingency_table)
    n = contingency_table.values.sum()
    k = min(contingency_table.shape) - 1
    if n == 0 or k == 0:
        return 0.0
    return float(np.sqrt(chi2 / (n * k)))


def _chi_square_test(df: pd.DataFrame, col1: str, col2: str) -> dict:
    sub = df[[col1, col2]].dropna()
    ct = pd.crosstab(sub[col1], sub[col2])
    chi2, p, dof, _ = chi2_contingency(ct)
    v = _cramers_v(ct)
    sig = bool(p < 0.05)
    return {
        "test": "Chi-Square",
        "col1": col1,
        "col2": col2,
        "statistic": round(float(chi2), 4),
        "p_value": round(float(p), 4),
        "dof": int(dof),
        "effect_size": round(v, 4),
        "effect_size_metric": "Cramér's V",
        "significant": sig,
        "interpretation": (
            f"Chi-square test between '{col1}' and '{col2}': "
            f"χ²={round(float(chi2),4)}, df={int(dof)}, p={round(float(p),4)}, V={round(v,4)}. "
            f"{'Significant association.' if sig else 'No significant association.'} at α=0.05."
        ),
    }


def _mann_whitney_test(df: pd.DataFrame, group_col: str, group_a: str, group_b: str, value_col: str) -> dict:
    a_vals = pd.to_numeric(df.loc[df[group_col] == group_a, value_col], errors="coerce").dropna()
    b_vals = pd.to_numeric(df.loc[df[group_col] == group_b, value_col], errors="coerce").dropna()
    if len(a_vals) < 2 or len(b_vals) < 2:
        return {"test": "Mann-Whitney U", "error": "Insufficient data in one or both groups."}
    stat, p = mannwhitneyu(a_vals, b_vals, alternative="two-sided")
    # Rank-biserial correlation as effect size
    n1, n2 = len(a_vals), len(b_vals)
    r = 1 - (2 * float(stat)) / (n1 * n2)
    sig = bool(p < 0.05)
    return {
        "test": "Mann-Whitney U",
        "group_col": group_col,
        "value_col": value_col,
        "group_a": group_a,
        "group_b": group_b,
        "n_a": n1,
        "n_b": n2,
        "statistic": round(float(stat), 4),
        "p_value": round(float(p), 4),
        "effect_size": round(abs(r), 4),
        "effect_size_metric": "rank-biserial r",
        "significant": sig,
        "interpretation": (
            f"Mann-Whitney U test comparing '{value_col}' between {group_a} (n={n1}) and {group_b} (n={n2}): "
            f"U={round(float(stat),4)}, p={round(float(p),4)}, r={round(abs(r),4)}. "
            f"{'Significant difference.' if sig else 'No significant difference.'} at α=0.05."
        ),
    }


def _kruskal_wallis_test(df: pd.DataFrame, group_col: str, value_col: str) -> dict:
    groups = df[group_col].dropna().unique()
    group_data = [
        pd.to_numeric(df.loc[df[group_col] == g, value_col], errors="coerce").dropna().tolist()
        for g in groups
    ]
    group_data = [g for g in group_data if len(g) >= 2]
    if len(group_data) < 2:
        return {"test": "Kruskal-Wallis", "error": "Insufficient groups for test."}
    stat, p = kruskal(*group_data)
    # Eta-squared effect size approximation
    n_total = sum(len(g) for g in group_data)
    eta2 = (float(stat) - len(group_data) + 1) / (n_total - len(group_data)) if n_total > len(group_data) else 0.0
    sig = bool(p < 0.05)
    return {
        "test": "Kruskal-Wallis",
        "group_col": group_col,
        "value_col": value_col,
        "groups": [str(g) for g in groups],
        "statistic": round(float(stat), 4),
        "p_value": round(float(p), 4),
        "effect_size": round(float(eta2), 4),
        "effect_size_metric": "eta-squared",
        "significant": sig,
        "interpretation": (
            f"Kruskal-Wallis test for '{value_col}' across '{group_col}' groups: "
            f"H={round(float(stat),4)}, p={round(float(p),4)}, η²={round(float(eta2),4)}. "
            f"{'Significant differences among groups.' if sig else 'No significant differences.'} at α=0.05."
        ),
    }


def get_hypothesis_tests(df: pd.DataFrame) -> dict:
    try:
        results = []

        # 1. Chi-square: island vs electricity source
        if "A1_Island" in df.columns and "B1_ElectricitySource" in df.columns:
            results.append(_chi_square_test(df, "A1_Island", "B1_ElectricitySource"))

        # 2. Chi-square: gender vs willing adopt (categorical)
        if "A2_Gender" in df.columns and "E4_WillingAdopt" in df.columns:
            # Bin E4 into Low/High for categorical chi-square
            df2 = df.copy()
            df2["E4_Category"] = pd.to_numeric(df2["E4_WillingAdopt"], errors="coerce").apply(
                lambda x: "High (4-5)" if x >= 4 else ("Low (1-2)" if x <= 2 else "Medium (3)")
                if pd.notna(x) else np.nan
            )
            results.append(_chi_square_test(df2, "A2_Gender", "E4_Category"))

        # 3. Mann-Whitney U: E4_WillingAdopt between smartphone owners and non-owners
        if "E1_Smartphone" in df.columns and "E4_WillingAdopt" in df.columns:
            results.append(_mann_whitney_test(df, "E1_Smartphone", "Yes", "No", "E4_WillingAdopt"))

        # 4. Kruskal-Wallis: E4_WillingAdopt across islands
        if "A1_Island" in df.columns and "E4_WillingAdopt" in df.columns:
            results.append(_kruskal_wallis_test(df, "A1_Island", "E4_WillingAdopt"))

        return {"tests": results, "n_tests": len(results)}
    except Exception as exc:
        return {"error": str(exc)}
