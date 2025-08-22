import pandas as pd
import numpy as np
from .storage import load_csv

def compute_trends(ticker: str):
    df = load_csv("features", "features_daily.csv")
    if df is None or df.empty:
        return {}
    df = df[df["ticker"] == ticker.upper()].sort_values("date")
    if df.empty:
        return {}
    features = [
        c for c in df.columns if c not in ["date", "ticker"]
    ]
    result = {}
    for feat in features:
        vals = df[feat].dropna()
        if len(vals) < 90:
            continue
        short = vals[-7:]
        long = vals[-90:]
        short_mean = short.mean()
        long_mean = long.mean()
        result[feat] = {
            "short_term_delta": short_mean - long_mean,
            "long_term_delta": long_mean
        }
    return result
