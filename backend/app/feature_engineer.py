from __future__ import annotations

import pandas as pd
import numpy as np

from .storage import load_csv, save_csv


def _pct_change(series: pd.Series, periods: int) -> pd.Series:
    return series.pct_change(periods=periods).replace([np.inf, -np.inf], np.nan)


def engineer() -> pd.DataFrame:
    prices = load_csv("raw", "prices.csv")
    if prices is None:
        prices = pd.DataFrame()

    facts = load_csv("raw", "sec_facts.csv")
    if facts is None:
        facts = pd.DataFrame()

    news = load_csv("raw", "news.csv")
    if news is None:
        news = pd.DataFrame()

    if prices.empty:
        # minimal sample for offline demo
        prices = pd.DataFrame({
            "date": pd.date_range(end=pd.Timestamp.today(), periods=30).date,
            "ticker": ["AAPL"] * 30,
            "Open": np.linspace(150, 170, 30),
            "High": np.linspace(151, 171, 30),
            "Low": np.linspace(149, 169, 30),
            "Close": np.linspace(150, 170, 30) + np.random.randn(30),
            "Volume": np.random.randint(50_000_000, 120_000_000, 30),
        })
    prices["date"] = pd.to_datetime(prices["date"]).dt.date

    if news.empty:
        news = pd.DataFrame({
            "published": [str(pd.Timestamp.today())],
            "title": ["Sample positive news for AAPL"],
            "link": ["https://example.com"],
            "ticker": ["AAPL"],
            "sentiment": [0.4],
        })

    # Event features per day per ticker
    news["date"] = pd.to_datetime(news["published"]).dt.date
    if "event_category" not in news.columns:
        news["event_category"] = "other"
    news_daily = news.groupby(["ticker", "date"]).agg(
        news_count=("title", "count"),
        news_sentiment_mean=("sentiment", "mean"),
        negative_news_count=("sentiment", lambda s: (s < -0.2).sum()),
        event_debt_count=("event_category", lambda s: (s == "debt").sum()),
        event_warning_count=("event_category", lambda s: (s == "warning").sum()),
        event_executive_count=("event_category", lambda s: (s == "executive").sum()),
        event_supply_count=("event_category", lambda s: (s == "supply").sum()),
    ).reset_index()

    # Price features
    prices = prices.sort_values(["ticker", "date"])  # daily OHLCV
    prices["ret_1d"] = prices.groupby("ticker")["Close"].pct_change()
    prices["ret_7d"] = prices.groupby("ticker")["Close"].transform(lambda s: _pct_change(s, 7))
    prices["ret_30d"] = prices.groupby("ticker")["Close"].transform(lambda s: _pct_change(s, 30))
    prices["vol_30d"] = prices.groupby("ticker")["Close"].transform(lambda s: s.pct_change().rolling(30).std())

    features = prices.merge(news_daily, on=["ticker", "date"], how="left")
    for col in [
        "news_count", "news_sentiment_mean", "negative_news_count",
        "event_debt_count", "event_warning_count", "event_executive_count", "event_supply_count"
    ]:
        if col in features.columns:
            features[col] = features[col].fillna(0)

    # Company facts (static-ish, latest) merged onto all dates for given ticker
    if not facts.empty:
        facts_latest = facts.sort_values("as_of").groupby("ticker").tail(1)
        features = features.merge(
            facts_latest.drop(columns=["as_of"]),
            on="ticker",
            how="left",
        )

        # Derived ratios
        features["net_debt"] = (features["total_debt"].fillna(0) - features["cash"].fillna(0))
        features["leverage"] = features["net_debt"] / features["ebitda"].replace(0, np.nan)
        features["equity_ratio"] = features["equity"] / features["assets"].replace(0, np.nan)
    else:
        features["net_debt"] = np.nan
        features["leverage"] = np.nan
        features["equity_ratio"] = np.nan

    # Fill remaining NaNs reasonably
    numeric_cols = features.select_dtypes(include=[np.number]).columns
    features[numeric_cols] = features[numeric_cols].fillna(method="ffill").fillna(0)

    save_csv(features, "features", "features_daily.csv")
    return features


if __name__ == "__main__":
    engineer()


