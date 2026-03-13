import numpy as np
import pandas as pd
from scipy.stats import spearmanr

from services.data_loader import LIKERT_COLUMNS


def get_correlation_analysis(df: pd.DataFrame) -> dict:
    try:
        cols = [c for c in LIKERT_COLUMNS if c in df.columns]
        data = df[cols].apply(pd.to_numeric, errors="coerce").dropna()

        if data.shape[0] < 3:
            return {"error": "Not enough data rows for correlation analysis."}

        n = len(cols)
        corr_matrix: dict[str, dict] = {}
        pval_matrix: dict[str, dict] = {}
        significant_pairs: list[dict] = []

        for i, col_i in enumerate(cols):
            corr_matrix[col_i] = {}
            pval_matrix[col_i] = {}
            for j, col_j in enumerate(cols):
                if i == j:
                    corr_matrix[col_i][col_j] = 1.0
                    pval_matrix[col_i][col_j] = 0.0
                else:
                    rho, pv = spearmanr(data[col_i], data[col_j])
                    corr_matrix[col_i][col_j] = round(float(rho), 4)
                    pval_matrix[col_i][col_j] = round(float(pv), 4)
                    if i < j and pv < 0.05:
                        strength = (
                            "strong" if abs(rho) >= 0.6
                            else "moderate" if abs(rho) >= 0.4
                            else "weak"
                        )
                        direction = "positive" if rho > 0 else "negative"
                        significant_pairs.append(
                            {
                                "col1": col_i,
                                "col2": col_j,
                                "rho": round(float(rho), 4),
                                "p_value": round(float(pv), 4),
                                "strength": strength,
                                "direction": direction,
                            }
                        )

        explanation = (
            f"Spearman rank correlations were computed across {n} Likert-scale items "
            f"(n={len(data)} valid responses). "
        )
        if significant_pairs:
            top = significant_pairs[0]
            explanation += (
                f"Notably, '{top['col1']}' and '{top['col2']}' show a "
                f"{top['strength']} {top['direction']} correlation (ρ={top['rho']}, p={top['p_value']})."
            )
        else:
            explanation += "No statistically significant correlations were detected at p<0.05."

        return {
            "columns": cols,
            "correlation_matrix": corr_matrix,
            "p_value_matrix": pval_matrix,
            "significant_pairs": significant_pairs,
            "explanation": explanation,
        }
    except Exception as exc:
        return {"error": str(exc)}
