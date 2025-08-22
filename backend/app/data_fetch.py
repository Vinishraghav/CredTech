from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime
from typing import Dict, List

import feedparser
import pandas as pd
import requests
import yfinance as yf
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

from .config import SEC_USER_AGENT, TICKERS
from .storage import save_csv, data_path


SEC_COMPANYFACTS_URL = "https://data.sec.gov/api/xbrl/companyfacts/CIK{CIK}.json"


@dataclass
class NewsItem:
    published: str
    title: str
    link: str
    ticker: str
    sentiment: float
    event_category: str
    event_severity: float


def fetch_yahoo_prices(tickers: List[str]) -> pd.DataFrame:
    data = yf.download(tickers=tickers, period="1y", interval="1d", group_by="ticker", auto_adjust=True, threads=True)
    frames: List[pd.DataFrame] = []
    for ticker in tickers:
        tdf = data[ticker].reset_index().rename(columns={"Date": "date"})
        tdf["ticker"] = ticker
        frames.append(tdf[["date", "ticker", "Open", "High", "Low", "Close", "Volume"]])
    df = pd.concat(frames, ignore_index=True)
    df["date"] = pd.to_datetime(df["date"]).dt.date
    return df


def _sec_get_json(url: str) -> dict:
    headers = {"User-Agent": SEC_USER_AGENT}
    r = requests.get(url, headers=headers, timeout=30)
    r.raise_for_status()
    return r.json()


def _guess_cik_from_ticker(ticker: str) -> str | None:
    # Lightweight mapping using SEC ticker endpoint
    try:
        r = requests.get(
            "https://www.sec.gov/files/company_tickers.json",
            headers={"User-Agent": SEC_USER_AGENT},
            timeout=30,
        )
        r.raise_for_status()
        data = r.json()
        for _, v in data.items():
            if v.get("ticker", "").upper() == ticker.upper():
                return str(v.get("cik_str")).zfill(10)
    except Exception:
        return None
    return None


def fetch_sec_key_facts(tickers: List[str]) -> pd.DataFrame:
    rows = []
    for ticker in tickers:
        cik = _guess_cik_from_ticker(ticker)
        if not cik:
            continue
        url = SEC_COMPANYFACTS_URL.format(CIK=cik)
        try:
            j = _sec_get_json(url)
        except Exception:
            continue
        facts = j.get("facts", {}).get("us-gaap", {})
        def _latest(fact_key: str):
            arr = facts.get(fact_key, {}).get("units", {})
            if not arr:
                return None
            # take first unit list
            unit_key = next(iter(arr.keys()))
            vals = arr[unit_key]
            vals = sorted(vals, key=lambda x: x.get("end", ""))
            return vals[-1] if vals else None
        rev = _latest("Revenues") or _latest("SalesRevenueNet")
        ebit = _latest("OperatingIncomeLoss")
        ebitda = _latest("ProfitLoss")
        total_debt = _latest("LongTermDebtAndCapitalLeaseObligations") or _latest("LongTermDebtNoncurrent")
        cash = _latest("CashAndCashEquivalentsAtCarryingValue")
        assets = _latest("Assets")
        equity = _latest("StockholdersEquity")
        as_of = None
        for x in [rev, ebit, ebitda, total_debt, cash, assets, equity]:
            if x and x.get("end"):
                as_of = x.get("end")
        rows.append({
            "ticker": ticker,
            "as_of": as_of,
            "revenue": rev.get("val") if rev else None,
            "ebit": ebit.get("val") if ebit else None,
            "ebitda": ebitda.get("val") if ebitda else None,
            "total_debt": total_debt.get("val") if total_debt else None,
            "cash": cash.get("val") if cash else None,
            "assets": assets.get("val") if assets else None,
            "equity": equity.get("val") if equity else None,
        })
    return pd.DataFrame(rows)


def fetch_reuters_news(tickers: List[str]) -> List[NewsItem]:
    feeds = [
        "https://feeds.reuters.com/reuters/businessNews",
        "https://feeds.reuters.com/reuters/companyNews",
    ]
    analyzer = SentimentIntensityAnalyzer()
    items: List[NewsItem] = []

    def classify_event(title: str) -> str:
        t = title.lower()
        if any(k in t for k in ["debt", "bond", "refinanc", "downgrade", "default"]):
            return "debt"
        if any(k in t for k in ["warning", "profit warning", "guidance cut", "cuts guidance", "misses estimates"]):
            return "warning"
        if any(k in t for k in ["ceo", "cfo", "resign", "steps down", "executive"]):
            return "executive"
        if any(k in t for k in ["supply", "shortage", "disruption", "strike", "shutdown"]):
            return "supply"
        return "other"
    for url in feeds:
        parsed = feedparser.parse(url)
        for entry in parsed.entries:
            title = entry.get("title", "")
            link = entry.get("link", "")
            published = entry.get("published", datetime.utcnow().isoformat())
            for t in tickers:
                if t.upper() in title.upper():
                    sentiment = analyzer.polarity_scores(title).get("compound", 0.0)
                    category = classify_event(title)
                    severity = float(sentiment)
                    items.append(NewsItem(published=published, title=title, link=link, ticker=t, sentiment=sentiment, event_category=category, event_severity=severity))
    return items


def run_fetch() -> None:
    prices = fetch_yahoo_prices(TICKERS)
    save_csv(prices, "raw", "prices.csv")

    facts = fetch_sec_key_facts(TICKERS)
    save_csv(facts, "raw", "sec_facts.csv")

    news = fetch_reuters_news(TICKERS)
    news_rows = [n.__dict__ for n in news]
    df_news = pd.DataFrame(news_rows, columns=["published", "title", "link", "ticker", "sentiment", "event_category", "event_severity"]) if news_rows else pd.DataFrame(columns=["published", "title", "link", "ticker", "sentiment", "event_category", "event_severity"])
    save_csv(df_news, "raw", "news.csv")


if __name__ == "__main__":
    run_fetch()


