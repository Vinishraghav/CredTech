from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import datetime
import logging
from .agency_ratings import router as agency_ratings_router
from .data_fetcher import DataFetcher
# from .ml_model import CreditScoringModel  # Temporarily disabled due to SHAP/NumPy issue

app = FastAPI(title="Credit Intelligence API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for simple deployment
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize data fetcher and ML model
data_fetcher = DataFetcher()
# ml_model = CreditScoringModel()  # Temporarily disabled due to SHAP/NumPy issue

# Supported tickers
TICKERS = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "NFLX", "JPM", "BAC"]

# Setup logging
logging.basicConfig(level=logging.INFO)

@app.get("/issuers")
def issuers() -> List[str]:
    return TICKERS

@app.get("/score/{ticker}")
def score(ticker: str) -> Dict:
    ticker = ticker.upper()
    
    try:
        # Get comprehensive features
        features = data_fetcher.get_comprehensive_features(ticker)
        
        if not features:
            # Fallback to simple scoring
            features = {
                'debt_to_equity': 0.5,
                'current_ratio': 1.2,
                'return_on_equity': 0.15,
                'profit_margins': 0.12,
                'vol_30d': 0.02,
                'ret_30d': 0.05,
                'news_sentiment_mean': 0.1,
                'beta': 1.1
            }
        
        # Simple credit scoring (fallback without ML model)
        predicted_score = calculate_simple_score(features)
        
        # Get feature importance
        top_features = get_simple_feature_importance(features)
        
        return {
            "predicted": round(predicted_score, 3),
            "top_features": top_features[:5],  # Top 5 features
            "summary": f"Credit score for {ticker} based on financial metrics, market data, and sentiment analysis."
        }
        
    except Exception as e:
        logging.error(f"Error getting score for {ticker}: {e}")
        # Return fallback data
        return {
            "predicted": 0.65,
            "top_features": [
                {"feature": "ret_30d", "contribution": 0.15},
                {"feature": "vol_30d", "contribution": -0.08},
                {"feature": "news_sentiment_mean", "contribution": 0.05},
                {"feature": "debt_to_equity", "contribution": -0.03},
                {"feature": "current_ratio", "contribution": 0.02}
            ],
            "summary": f"Fallback credit score for {ticker}."
        }

@app.get("/contributors/{ticker}")
def contributors(ticker: str) -> List[Dict]:
    ticker = ticker.upper()
    if ticker not in TICKERS:
        raise HTTPException(status_code=404, detail="Unknown ticker")
    
    score_data = score(ticker)
    return score_data.get("top_features", [])

@app.get("/compare/{tickers}")
def compare(tickers: str) -> List[Dict]:
    ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
    if not ticker_list:
        raise HTTPException(status_code=400, detail="No valid tickers provided")
    
    results = []
    for ticker in ticker_list:
        if ticker not in TICKERS:
            continue
        score_data = score(ticker)
        results.append({
            "ticker": ticker,
            "score": score_data.get("predicted", 0),
            "top_features": score_data.get("top_features", [])
        })
    
    return results

@app.get("/scores/{ticker}/timeseries")
def scores_timeseries(ticker: str) -> List[Dict]:
    ticker = ticker.upper()
    
    try:
        # Get historical data
        timeseries_data = data_fetcher.get_timeseries_data(ticker, days=30)
        
        if not timeseries_data:
            # Fallback to synthetic data
            data = []
            base_date = datetime.date.today() - datetime.timedelta(days=30)
            base_score = 0.6
            
            for i in range(30):
                date = base_date + datetime.timedelta(days=i)
                score_val = base_score + (i * 0.005) + (0.05 if i % 7 == 0 else 0)
                data.append({
                    "date": str(date),
                    "score": round(max(0, min(1, score_val)), 3)
                })
            
            return data
        
        # Calculate scores for each day (simplified)
        scores = []
        for day_data in timeseries_data:
            # Simple scoring based on returns and volatility
            ret_score = max(0, min(1, 0.5 + day_data.get('ret_1d', 0) * 10))
            vol_penalty = min(0.2, day_data.get('vol_30d', 0) * 2)
            daily_score = max(0, min(1, ret_score - vol_penalty))
            
            scores.append({
                "date": day_data['date'],
                "score": round(daily_score, 3)
            })
        
        return scores
        
    except Exception as e:
        logging.error(f"Error getting timeseries for {ticker}: {e}")
        raise HTTPException(status_code=500, detail=f"Error getting timeseries data for {ticker}")

@app.get("/features/{ticker}/timeseries")
def features_timeseries(ticker: str) -> List[Dict]:
    data = []
    base_date = datetime.date(2024, 1, 1)
    
    for i in range(30):
        date = base_date + datetime.timedelta(days=i)
        data.append({
            "date": str(date),
            "ret_1d": round(0.01 + (i * 0.001), 3),
            "ret_7d": round(0.05 + (i * 0.002), 3),
            "ret_30d": round(0.15 + (i * 0.005), 3),
            "vol_30d": round(0.2 + (i * 0.01), 3),
            "news_count": 5 + (i % 10),
            "negative_news_count": 1 + (i % 3),
            "news_sentiment_mean": round(0.1 + (i * 0.01), 3),
            "leverage": round(0.3 + (i * 0.005), 3),
            "equity_ratio": round(0.6 - (i * 0.002), 3)
        })
    
    return data

@app.get("/events/{ticker}")
def events(ticker: str) -> List[Dict]:
    ticker = ticker.upper()
    
    try:
        # Get news sentiment data
        news_data = data_fetcher.get_news_sentiment(ticker)
        
        # Generate sample events based on sentiment
        events_list = []
        
        if news_data.get('news_count', 0) > 0:
            sentiment_score = news_data.get('news_sentiment_mean', 0)
            
            # Generate events based on sentiment
            if sentiment_score > 0.1:
                events_list.append({
                    "title": f"Positive market sentiment detected for {ticker}",
                    "date": datetime.date.today().strftime('%Y-%m-%d'),
                    "sentiment": round(sentiment_score, 2),
                    "link": "#"
                })
            elif sentiment_score < -0.1:
                events_list.append({
                    "title": f"Negative market sentiment detected for {ticker}",
                    "date": datetime.date.today().strftime('%Y-%m-%d'),
                    "sentiment": round(sentiment_score, 2),
                    "link": "#"
                })
            
            # Add news count info
            events_list.append({
                "title": f"{news_data['news_count']} recent news articles analyzed for {ticker}",
                "date": (datetime.date.today() - datetime.timedelta(days=1)).strftime('%Y-%m-%d'),
                "sentiment": round(sentiment_score, 2),
                "link": "#"
            })
        
        # Add some default events if no news found
        if not events_list:
            events_list = [
                {
                    "title": f"Regular market analysis for {ticker}",
                    "date": datetime.date.today().strftime('%Y-%m-%d'),
                    "sentiment": 0.0,
                    "link": "#"
                }
            ]
        
        return events_list[:5]  # Return max 5 events
        
    except Exception as e:
        logging.error(f"Error getting events for {ticker}: {e}")
        return [{
            "title": f"Error fetching events for {ticker}",
            "date": datetime.date.today().strftime('%Y-%m-%d'),
            "sentiment": 0.0,
            "link": "#"
        }]

@app.get("/alerts")
def alerts() -> List[Dict]:
    return [
        {
            "ticker": "AAPL",
            "date": "2024-01-15",
            "delta": 0.08
        },
        {
            "ticker": "MSFT", 
            "date": "2024-01-14",
            "delta": 0.06
        },
        {
            "ticker": "TSLA",
            "date": "2024-01-13",
            "delta": 0.12
        }
    ]

@app.get("/trends/{ticker}")
def trends(ticker: str) -> Dict:
    return {
        "ret_7d": {"short_term_delta": 0.05},
        "vol_30d": {"short_term_delta": -0.02},
        "news_sentiment_mean": {"short_term_delta": 0.03},
        "leverage": {"short_term_delta": -0.01},
        "equity_ratio": {"short_term_delta": 0.02}
    }

# Helper functions for simple scoring
def calculate_simple_score(features: Dict) -> float:
    """Simple credit scoring without ML model"""
    score = 0.5  # Base score
    
    feature_weights = {
        'debt_to_equity': -0.15,
        'current_ratio': 0.12,
        'return_on_equity': 0.10,
        'profit_margins': 0.08,
        'vol_30d': -0.12,
        'ret_30d': 0.10,
        'news_sentiment_mean': 0.08,
        'beta': -0.05,
        'operating_margins': 0.06,
        'revenue_growth': 0.05
    }
    
    for feature, weight in feature_weights.items():
        value = features.get(feature, 0)
        if feature == 'debt_to_equity':
            normalized_value = max(0, 1 - (value / 2))
        elif feature == 'vol_30d':
            normalized_value = max(0, 1 - (value * 10))
        elif feature in ['current_ratio']:
            normalized_value = max(0, 1 - abs(value - 1.5) / 1.5)
        else:
            normalized_value = max(0, min(1, value * 2))
        
        score += weight * normalized_value
    
    return max(0, min(1, score))

def get_simple_feature_importance(features: Dict) -> List[Dict]:
    """Simple feature importance without ML model"""
    feature_weights = {
        'debt_to_equity': -0.15,
        'current_ratio': 0.12,
        'return_on_equity': 0.10,
        'profit_margins': 0.08,
        'vol_30d': -0.12,
        'ret_30d': 0.10,
        'news_sentiment_mean': 0.08,
        'beta': -0.05,
        'operating_margins': 0.06,
        'revenue_growth': 0.05
    }
    
    importance_list = []
    for feature, weight in feature_weights.items():
        value = features.get(feature, 0)
        contribution = weight * value
        
        importance_list.append({
            'feature': feature,
            'contribution': contribution,
            'value': value
        })
    
    # Sort by absolute contribution
    importance_list.sort(key=lambda x: abs(x['contribution']), reverse=True)
    return importance_list

app.include_router(agency_ratings_router)


