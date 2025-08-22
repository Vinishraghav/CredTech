import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import requests
from typing import Dict, List, Optional
import feedparser
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import logging

logger = logging.getLogger(__name__)

class DataFetcher:
    def __init__(self):
        self.analyzer = SentimentIntensityAnalyzer()
        
    def get_stock_data(self, ticker: str, period: str = "1y") -> pd.DataFrame:
        """Fetch stock data from Yahoo Finance"""
        try:
            stock = yf.Ticker(ticker)
            data = stock.history(period=period)
            return data
        except Exception as e:
            logger.error(f"Error fetching stock data for {ticker}: {e}")
            return pd.DataFrame()
    
    def get_financial_metrics(self, ticker: str) -> Dict:
        """Get key financial metrics for a ticker"""
        try:
            stock = yf.Ticker(ticker)
            info = stock.info
            
            # Extract key financial metrics
            metrics = {
                'market_cap': info.get('marketCap', 0),
                'enterprise_value': info.get('enterpriseValue', 0),
                'trailing_pe': info.get('trailingPE', 0),
                'forward_pe': info.get('forwardPE', 0),
                'price_to_book': info.get('priceToBook', 0),
                'debt_to_equity': info.get('debtToEquity', 0),
                'return_on_equity': info.get('returnOnEquity', 0),
                'return_on_assets': info.get('returnOnAssets', 0),
                'current_ratio': info.get('currentRatio', 0),
                'quick_ratio': info.get('quickRatio', 0),
                'gross_margins': info.get('grossMargins', 0),
                'operating_margins': info.get('operatingMargins', 0),
                'profit_margins': info.get('profitMargins', 0),
                'revenue_growth': info.get('revenueGrowth', 0),
                'earnings_growth': info.get('earningsGrowth', 0),
                'beta': info.get('beta', 1.0),
                'fifty_two_week_high': info.get('fiftyTwoWeekHigh', 0),
                'fifty_two_week_low': info.get('fiftyTwoWeekLow', 0)
            }
            
            return metrics
        except Exception as e:
            logger.error(f"Error fetching financial metrics for {ticker}: {e}")
            return {}
    
    def calculate_technical_features(self, data: pd.DataFrame) -> Dict:
        """Calculate technical indicators from price data"""
        if data.empty:
            return {}
        
        try:
            # Price returns
            data['ret_1d'] = data['Close'].pct_change(1)
            data['ret_7d'] = data['Close'].pct_change(7)
            data['ret_30d'] = data['Close'].pct_change(30)
            
            # Volatility
            data['vol_7d'] = data['ret_1d'].rolling(7).std()
            data['vol_30d'] = data['ret_1d'].rolling(30).std()
            
            # Moving averages
            data['ma_7'] = data['Close'].rolling(7).mean()
            data['ma_30'] = data['Close'].rolling(30).mean()
            data['ma_ratio'] = data['Close'] / data['ma_30']
            
            # RSI
            delta = data['Close'].diff()
            gain = (delta.where(delta > 0, 0)).rolling(14).mean()
            loss = (-delta.where(delta < 0, 0)).rolling(14).mean()
            rs = gain / loss
            data['rsi'] = 100 - (100 / (1 + rs))
            
            # Volume indicators
            data['volume_ma'] = data['Volume'].rolling(30).mean()
            data['volume_ratio'] = data['Volume'] / data['volume_ma']
            
            # Get latest values
            latest = data.iloc[-1]
            
            features = {
                'ret_1d': latest.get('ret_1d', 0),
                'ret_7d': latest.get('ret_7d', 0),
                'ret_30d': latest.get('ret_30d', 0),
                'vol_7d': latest.get('vol_7d', 0),
                'vol_30d': latest.get('vol_30d', 0),
                'ma_ratio': latest.get('ma_ratio', 1),
                'rsi': latest.get('rsi', 50),
                'volume_ratio': latest.get('volume_ratio', 1)
            }
            
            return features
        except Exception as e:
            logger.error(f"Error calculating technical features: {e}")
            return {}
    
    def get_news_sentiment(self, ticker: str, days: int = 7) -> Dict:
        """Get news sentiment for a ticker"""
        try:
            # Use RSS feeds for news (simplified approach)
            news_urls = [
                f"https://feeds.finance.yahoo.com/rss/2.0/headline?s={ticker}&region=US&lang=en-US",
                f"https://www.google.com/finance/company_news?q={ticker}&output=rss"
            ]
            
            articles = []
            for url in news_urls:
                try:
                    feed = feedparser.parse(url)
                    for entry in feed.entries[:10]:  # Limit to 10 articles per source
                        articles.append({
                            'title': entry.title,
                            'published': entry.get('published', ''),
                            'summary': entry.get('summary', entry.title)
                        })
                except Exception as e:
                    logger.warning(f"Error fetching news from {url}: {e}")
                    continue
            
            if not articles:
                return {
                    'news_count': 0,
                    'positive_news_count': 0,
                    'negative_news_count': 0,
                    'news_sentiment_mean': 0,
                    'news_sentiment_std': 0
                }
            
            # Analyze sentiment
            sentiments = []
            positive_count = 0
            negative_count = 0
            
            for article in articles:
                text = f"{article['title']} {article['summary']}"
                sentiment = self.analyzer.polarity_scores(text)
                compound = sentiment['compound']
                sentiments.append(compound)
                
                if compound > 0.1:
                    positive_count += 1
                elif compound < -0.1:
                    negative_count += 1
            
            return {
                'news_count': len(articles),
                'positive_news_count': positive_count,
                'negative_news_count': negative_count,
                'news_sentiment_mean': np.mean(sentiments) if sentiments else 0,
                'news_sentiment_std': np.std(sentiments) if sentiments else 0
            }
            
        except Exception as e:
            logger.error(f"Error getting news sentiment for {ticker}: {e}")
            return {
                'news_count': 0,
                'positive_news_count': 0,
                'negative_news_count': 0,
                'news_sentiment_mean': 0,
                'news_sentiment_std': 0
            }
    
    def get_comprehensive_features(self, ticker: str) -> Dict:
        """Get all features for a ticker"""
        try:
            # Get stock data
            stock_data = self.get_stock_data(ticker, period="1y")
            
            # Get financial metrics
            financial_metrics = self.get_financial_metrics(ticker)
            
            # Calculate technical features
            technical_features = self.calculate_technical_features(stock_data)
            
            # Get news sentiment
            news_features = self.get_news_sentiment(ticker)
            
            # Combine all features
            all_features = {
                **financial_metrics,
                **technical_features,
                **news_features
            }
            
            return all_features
            
        except Exception as e:
            logger.error(f"Error getting comprehensive features for {ticker}: {e}")
            return {}
    
    def get_timeseries_data(self, ticker: str, days: int = 30) -> List[Dict]:
        """Get historical timeseries data"""
        try:
            stock_data = self.get_stock_data(ticker, period="3mo")
            
            if stock_data.empty:
                return []
            
            # Calculate features for each day
            stock_data['ret_1d'] = stock_data['Close'].pct_change(1)
            stock_data['ret_7d'] = stock_data['Close'].pct_change(7)
            stock_data['vol_30d'] = stock_data['ret_1d'].rolling(30).std()
            
            # Get last N days
            recent_data = stock_data.tail(days)
            
            timeseries = []
            for date, row in recent_data.iterrows():
                timeseries.append({
                    'date': date.strftime('%Y-%m-%d'),
                    'close_price': round(row['Close'], 2),
                    'ret_1d': round(row.get('ret_1d', 0), 4),
                    'ret_7d': round(row.get('ret_7d', 0), 4),
                    'vol_30d': round(row.get('vol_30d', 0), 4),
                    'volume': int(row['Volume'])
                })
            
            return timeseries
            
        except Exception as e:
            logger.error(f"Error getting timeseries data for {ticker}: {e}")
            return []
