import numpy as np
import pandas as pd
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

from services.data_loader import LIKERT_COLUMNS

FACTOR_LABELS = {
    0: "Energy Challenge Perception",
    1: "Technology Readiness",
    2: "Adoption Willingness",
}


def get_factor_analysis(df: pd.DataFrame) -> dict:
    try:
        cols = [c for c in LIKERT_COLUMNS if c in df.columns]
        data = df[cols].apply(pd.to_numeric, errors="coerce").dropna()

        if data.shape[0] < 3:
            return {"error": "Not enough data for factor analysis."}

        scaler = StandardScaler()
        scaled = scaler.fit_transform(data)

        n_components = min(len(cols), data.shape[0])
        pca = PCA(n_components=n_components)
        pca.fit(scaled)

        eigenvalues = pca.explained_variance_.tolist()
        explained_var = pca.explained_variance_ratio_.tolist()
        cumulative_var = list(np.cumsum(explained_var))

        # Scree plot data
        scree_data = [
            {"component": i + 1, "eigenvalue": round(float(ev), 4)}
            for i, ev in enumerate(eigenvalues)
        ]

        # Component loadings (first 3 components or fewer)
        n_show = min(3, n_components)
        loadings_matrix = pca.components_[:n_show]  # shape: (n_show, n_features)
        loadings: dict[str, dict] = {}
        for i in range(n_show):
            label = FACTOR_LABELS.get(i, f"Component {i+1}")
            loadings[label] = {
                col: round(float(loadings_matrix[i, j]), 4) for j, col in enumerate(cols)
            }

        # Identify dominant items per factor
        factor_top_items = {}
        for i in range(n_show):
            label = FACTOR_LABELS.get(i, f"Component {i+1}")
            abs_loadings = [(cols[j], abs(loadings_matrix[i, j])) for j in range(len(cols))]
            abs_loadings.sort(key=lambda x: x[1], reverse=True)
            factor_top_items[label] = [item for item, _ in abs_loadings[:3]]

        n_sig_factors = int(sum(1 for ev in eigenvalues if ev >= 1.0))

        explanation = (
            f"PCA was performed on {len(cols)} Likert-scale items (n={len(data)} responses). "
            f"{n_sig_factors} component(s) have eigenvalues ≥ 1 (Kaiser criterion). "
            f"The first three components explain "
            f"{round(sum(explained_var[:3])*100, 1)}% of total variance. "
            f"Components are labelled: {', '.join(FACTOR_LABELS[i] for i in range(n_show))}."
        )

        return {
            "n_items": len(cols),
            "n_observations": len(data),
            "eigenvalues": [round(float(e), 4) for e in eigenvalues],
            "explained_variance_ratio": [round(float(v), 4) for v in explained_var],
            "cumulative_variance": [round(float(v), 4) for v in cumulative_var],
            "scree_data": scree_data,
            "component_loadings": loadings,
            "factor_top_items": factor_top_items,
            "n_significant_factors": n_sig_factors,
            "explanation": explanation,
        }
    except Exception as exc:
        return {"error": str(exc)}
