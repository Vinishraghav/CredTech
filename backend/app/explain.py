from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List

import joblib
import numpy as np
import pandas as pd
import shap


from .storage import load_csv
from .trends import compute_trends


MODEL_PATH = Path("backend/app/models/credit_gbm.joblib")
FEATURES_META_PATH = Path("backend/app/models/features_meta.json")


def load_model_and_meta():
    model = joblib.load(MODEL_PATH)
    meta = json.loads(FEATURES_META_PATH.read_text())
    return model, meta


def compute_shap_for_latest(ticker: str) -> Dict:
    features = load_csv("features", "features_daily.csv")
    if features is None or features.empty:
        raise RuntimeError("No features available.")
    model, meta = load_model_and_meta()
    X_cols: List[str] = meta["feature_columns"]

    df_t = features[features["ticker"] == ticker].sort_values("date")
    if df_t.empty:
        raise ValueError(f"No data for ticker {ticker}")
    latest = df_t.iloc[[-1]]
    X = latest[X_cols].values

    # SHAP using kernel/explainer on the pipeline's estimator
    # TreeExplainer isn't ideal for GBM in a pipeline; we use KernelExplainer approx for demo scale
    explainer = shap.LinearExplainer(model.named_steps["gbm"], shap.sample(df_t[X_cols], min(200, len(df_t))), feature_dependence="independent") if False else shap.Explainer(model.predict, shap.sample(features[X_cols], min(200, len(features))))
    shap_values = explainer(X)

    base_value = float(np.mean(explainer.expected_value)) if isinstance(explainer.expected_value, (list, np.ndarray)) else float(explainer.expected_value)
    contribs = shap_values.values[0]
    pairs = sorted(zip(X_cols, contribs), key=lambda x: abs(x[1]), reverse=True)
    top5 = pairs[:5]

    # Deterministic summary template
    direction_terms = [
        ("leverage", "Net leverage"),
        ("negative_news_count", "Negative news"),
        ("vol_30d", "Volatility"),
        ("ret_7d", "Recent returns (7d)"),
        ("equity_ratio", "Equity ratio"),
        ("news_sentiment_mean", "News sentiment"),
    ]
    parts = []
    for feat_key, label in direction_terms:
        for name, val in top5:
            if name == feat_key:
                sign = "+" if val > 0 else "-"
                parts.append(f"{label} {('↑' if val>0 else '↓')} (contrib {sign}{abs(val):.3f})")
                break
    if not parts:
        for name, val in top5:
            sign = "+" if val > 0 else "-"
            parts.append(f"{name} (contrib {sign}{abs(val):.3f})")


    # Trend deltas summary
    trends = compute_trends(ticker)
    if trends:
        # Find top delta (by abs value, risk-increasing)
        deltas = [(k, v["short_term_delta"]) for k, v in trends.items() if abs(v["short_term_delta"]) > 0]
        if deltas:
            deltas.sort(key=lambda x: abs(x[1]), reverse=True)
            top_feat, delta = deltas[0]
            direction = "increased" if delta > 0 else "decreased"
            trend_str = f"{top_feat} {direction} sharply in last 7d vs 90d avg"
            summary = f"{', '.join(parts[:2])}, {trend_str}"
        else:
            summary = ", ".join(parts[:3])
    else:
        summary = ", ".join(parts[:3])

    return {
        "base_value": base_value,
        "predicted": float(model.predict(X)[0]),
        "top_contributors": [{"feature": n, "contribution": float(v)} for n, v in top5],
        "summary": summary,
    }


if __name__ == "__main__":
    print(compute_shap_for_latest("AAPL"))


