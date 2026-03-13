import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import LabelEncoder

from services.data_loader import LIKERT_COLUMNS

CATEGORICAL_PREDICTORS = ["A1_Island", "A2_Gender", "A3_AgeGroup", "A4_Education", "A5_Occupation",
                           "D1_AwareRenewable", "E1_Smartphone", "E2_Internet"]
LIKERT_PREDICTORS = ["C1_HighCost", "C2_UnreliableDaily", "C3_UnreliableLivelihood", "C4_FuelAvailability",
                     "D2_RenewableSuitable", "D3_ReduceDiesel", "E3_MobileApps", "E5_TrainingInterest",
                     "E6_BehaviorChange"]


def get_regression_analysis(df: pd.DataFrame) -> dict:
    try:
        target = "E4_WillingAdopt"
        if target not in df.columns:
            return {"error": f"Target column '{target}' not found."}

        work = df.copy()

        # Encode categorical predictors using label encoding
        encoded_cols = []
        for col in CATEGORICAL_PREDICTORS:
            if col in work.columns:
                le = LabelEncoder()
                work[col + "_enc"] = le.fit_transform(work[col].astype(str))
                encoded_cols.append(col + "_enc")

        likert_cols = [c for c in LIKERT_PREDICTORS if c in work.columns]
        all_predictors = encoded_cols + likert_cols

        # Build feature matrix
        feature_df = work[all_predictors + [target]].apply(pd.to_numeric, errors="coerce").dropna()

        if len(feature_df) < 5:
            return {"error": "Insufficient data for regression analysis."}

        X = feature_df[all_predictors].values
        y = feature_df[target].values

        model = LinearRegression()
        model.fit(X, y)

        r_squared = float(model.score(X, y))

        # Map encoded names back to original names
        predictor_labels = []
        for col in all_predictors:
            if col.endswith("_enc"):
                predictor_labels.append(col[:-4])
            else:
                predictor_labels.append(col)

        coefficients = {
            label: round(float(coef), 6)
            for label, coef in zip(predictor_labels, model.coef_)
        }
        coefficients["intercept"] = round(float(model.intercept_), 6)

        # Standardize coefficients for importance ranking
        X_std = (X - X.mean(axis=0)) / (X.std(axis=0) + 1e-9)
        model_std = LinearRegression().fit(X_std, y)
        importance = sorted(
            [
                {"predictor": label, "std_coefficient": round(float(coef), 6), "abs_importance": round(abs(float(coef)), 6)}
                for label, coef in zip(predictor_labels, model_std.coef_)
            ],
            key=lambda x: x["abs_importance"],
            reverse=True,
        )

        top_predictor = importance[0]["predictor"] if importance else "N/A"
        explanation = (
            f"Linear regression predicting E4_WillingAdopt (technology adoption willingness). "
            f"R²={round(r_squared, 4)} — the model explains {round(r_squared*100, 1)}% of variance. "
            f"The strongest predictor is '{top_predictor}' based on standardised coefficients. "
            f"n={len(feature_df)} valid observations used."
        )

        return {
            "target": target,
            "n_observations": int(len(feature_df)),
            "r_squared": round(r_squared, 4),
            "coefficients": coefficients,
            "predictor_importance": importance,
            "explanation": explanation,
        }
    except Exception as exc:
        return {"error": str(exc)}
