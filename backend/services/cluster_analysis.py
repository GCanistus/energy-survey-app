import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

from services.data_loader import LIKERT_COLUMNS

CLUSTER_DESCRIPTIONS = [
    "Low Engagement – respondents with low concern about energy challenges and low technology readiness.",
    "Moderate Engagement – respondents with moderate energy concerns and some willingness to adopt technology.",
    "High Engagement – respondents with high energy challenge perception and strong technology adoption intent.",
]


def _elbow_inertia(scaled: np.ndarray, k_range: range) -> list[dict]:
    results = []
    for k in k_range:
        km = KMeans(n_clusters=k, random_state=42, n_init=10)
        km.fit(scaled)
        results.append({"k": k, "inertia": round(float(km.inertia_), 2)})
    return results


def _optimal_k(elbow_data: list[dict]) -> int:
    """Simple elbow detection using largest drop in inertia."""
    if len(elbow_data) < 2:
        return elbow_data[0]["k"]
    inertias = [d["inertia"] for d in elbow_data]
    drops = [inertias[i] - inertias[i + 1] for i in range(len(inertias) - 1)]
    best_idx = int(np.argmax(drops))
    return elbow_data[best_idx + 1]["k"]


def get_cluster_analysis(df: pd.DataFrame) -> dict:
    try:
        cols = [c for c in LIKERT_COLUMNS if c in df.columns]
        data = df[cols].apply(pd.to_numeric, errors="coerce").dropna()

        if data.shape[0] < 6:
            return {"error": "Not enough data for cluster analysis (need ≥ 6 rows)."}

        scaler = StandardScaler()
        scaled = scaler.fit_transform(data)

        # Elbow method (k = 2–5)
        k_range = range(2, min(6, data.shape[0]))
        elbow_data = _elbow_inertia(scaled, k_range)
        optimal_k = _optimal_k(elbow_data)
        # Use k=3 as default unless elbow suggests otherwise; cap at data size
        k = max(2, min(optimal_k, 3, data.shape[0] - 1))

        km = KMeans(n_clusters=k, random_state=42, n_init=10)
        labels = km.fit_predict(scaled)

        # Cluster profiles: mean original scores per cluster
        data_with_cluster = data.copy()
        data_with_cluster["cluster"] = labels
        profiles = (
            data_with_cluster.groupby("cluster")[cols]
            .mean()
            .round(4)
            .to_dict(orient="index")
        )
        # Convert numpy keys/values
        profiles_clean = {
            int(k): {col: round(float(v), 4) for col, v in row.items()}
            for k, row in profiles.items()
        }

        cluster_sizes = {int(cl): int(cnt) for cl, cnt in zip(*np.unique(labels, return_counts=True))}

        # PCA 2D scatter data
        pca = PCA(n_components=2, random_state=42)
        coords = pca.fit_transform(scaled)
        scatter_data = [
            {
                "x": round(float(coords[i, 0]), 4),
                "y": round(float(coords[i, 1]), 4),
                "cluster": int(labels[i]),
            }
            for i in range(len(labels))
        ]

        descriptions = {i: CLUSTER_DESCRIPTIONS[i] if i < len(CLUSTER_DESCRIPTIONS) else f"Cluster {i}" for i in range(k)}

        explanation = (
            f"K-means clustering (k={k}) was applied to {len(cols)} Likert-scale items "
            f"(n={len(data)} responses). "
            f"Cluster sizes: {cluster_sizes}. "
            f"The elbow method suggested k={optimal_k} as optimal from the range 2–5."
        )

        return {
            "k": k,
            "n_observations": int(len(data)),
            "optimal_k_suggested": optimal_k,
            "elbow_data": elbow_data,
            "cluster_sizes": cluster_sizes,
            "cluster_profiles": profiles_clean,
            "cluster_descriptions": descriptions,
            "scatter_data": scatter_data,
            "explanation": explanation,
        }
    except Exception as exc:
        return {"error": str(exc)}
