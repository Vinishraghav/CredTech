from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from .storage import load_csv, data_path


MODEL_DIR = Path("backend/app/models")
MODEL_DIR.mkdir(parents=True, exist_ok=True)
MODEL_PATH = MODEL_DIR / "credit_gbm.joblib"
FEATURES_META_PATH = MODEL_DIR / "features_meta.json"


TARGET_COL = "score_target"


def _build_target(df: pd.DataFrame) -> pd.Series:
    # Hackathon target: forward 7d risk-adjusted return proxy (negative means riskier)
    df = df.sort_values(["ticker", "date"]).copy()
    fwd = df.groupby("ticker")["Close"].shift(-7)
    ret_fwd_7d = (fwd - df["Close"]) / df["Close"]
    # invert to be a "risk" score (lower future return → lower score)
    target = ret_fwd_7d.fillna(0)
    return target


def select_feature_columns(df: pd.DataFrame) -> List[str]:
    exclude = {"date", "ticker", "Open", "High", "Low", "Close"}
    cols = [c for c in df.columns if c not in exclude]
    numeric_cols = df[cols].select_dtypes(include=[np.number]).columns.tolist()
    return numeric_cols


def train() -> None:
    features = load_csv("features", "features_daily.csv")
    if features is None or features.empty:
        raise RuntimeError("No features found. Run feature_engineer.py first.")

    features[TARGET_COL] = _build_target(features)

    X_cols = select_feature_columns(features)
    X = features[X_cols].values
    y = features[TARGET_COL].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = Pipeline([
        ("scaler", StandardScaler(with_mean=False)),
        ("gbm", GradientBoostingRegressor(random_state=42))
    ])
    model.fit(X_train, y_train)

    joblib.dump(model, MODEL_PATH)
    FEATURES_META_PATH.write_text(json.dumps({"feature_columns": X_cols}))


if __name__ == "__main__":
    train()


