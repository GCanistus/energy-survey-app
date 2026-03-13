import numpy as np
import pandas as pd
from scipy.stats import chi2_contingency


def get_cross_tabulation(df: pd.DataFrame, question: str, demographic: str) -> dict:
    try:
        if question not in df.columns:
            return {"error": f"Column '{question}' not found in dataset."}
        if demographic not in df.columns:
            return {"error": f"Column '{demographic}' not found in dataset."}

        sub = df[[question, demographic]].dropna()
        if sub.empty:
            return {"error": "No data available after dropping missing values."}

        crosstab_counts = pd.crosstab(sub[question], sub[demographic])
        crosstab_pct = crosstab_counts.div(crosstab_counts.sum(axis=1), axis=0).multiply(100).round(2)

        # Chi-square test
        chi2, p_val, dof, expected = chi2_contingency(crosstab_counts)

        # Heatmap matrix (counts)
        heatmap = {
            "rows": crosstab_counts.index.tolist(),
            "columns": crosstab_counts.columns.tolist(),
            "matrix": crosstab_counts.values.tolist(),
            "pct_matrix": crosstab_pct.values.tolist(),
        }

        # Interpret chi-square
        sig = bool(p_val < 0.05)
        interpretation = (
            f"Chi-square test between '{question}' and '{demographic}': "
            f"χ²={round(float(chi2), 4)}, df={int(dof)}, p={round(float(p_val), 4)}. "
            f"The association is {'statistically significant' if sig else 'not statistically significant'} "
            f"at the 0.05 level."
        )

        return {
            "question": question,
            "demographic": demographic,
            "counts": {
                str(row): {str(col): int(crosstab_counts.loc[row, col]) for col in crosstab_counts.columns}
                for row in crosstab_counts.index
            },
            "row_percentages": {
                str(row): {str(col): float(crosstab_pct.loc[row, col]) for col in crosstab_pct.columns}
                for row in crosstab_pct.index
            },
            "chi_square": {
                "statistic": round(float(chi2), 4),
                "p_value": round(float(p_val), 4),
                "dof": int(dof),
                "significant": sig,
            },
            "heatmap_data": heatmap,
            "interpretation": interpretation,
        }
    except Exception as exc:
        return {"error": str(exc)}
