#!/usr/bin/env python3
"""
Simple test script to verify the backend API works
"""
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.app.data_fetcher import DataFetcher
from backend.app.ml_model import CreditScoringModel

def test_data_fetcher():
    print("Testing DataFetcher...")
    fetcher = DataFetcher()
    
    # Test with AAPL
    ticker = "AAPL"
    print(f"\nTesting {ticker}:")
    
    # Test stock data
    stock_data = fetcher.get_stock_data(ticker, period="1mo")
    print(f"Stock data shape: {stock_data.shape if not stock_data.empty else 'Empty'}")
    
    # Test financial metrics
    financial_metrics = fetcher.get_financial_metrics(ticker)
    print(f"Financial metrics count: {len(financial_metrics)}")
    
    # Test comprehensive features
    features = fetcher.get_comprehensive_features(ticker)
    print(f"Total features: {len(features)}")
    print(f"Sample features: {list(features.keys())[:5]}")
    
    return features

def test_ml_model():
    print("\nTesting ML Model...")
    model = CreditScoringModel()
    
    # Test with sample features
    sample_features = {
        'debt_to_equity': 0.5,
        'current_ratio': 1.2,
        'return_on_equity': 0.15,
        'profit_margins': 0.12,
        'vol_30d': 0.02,
        'ret_30d': 0.05,
        'news_sentiment_mean': 0.1,
        'beta': 1.1
    }
    
    # Predict score
    score = model.predict_score(sample_features)
    print(f"Predicted score: {score}")
    
    # Get feature importance
    importance = model.get_feature_importance(sample_features)
    print(f"Top 3 features:")
    for i, feat in enumerate(importance[:3]):
        print(f"  {i+1}. {feat['feature']}: {feat['contribution']:.3f}")

def main():
    print("=== CredTech Backend Test ===")
    
    try:
        # Test data fetching
        features = test_data_fetcher()
        
        # Test ML model
        test_ml_model()
        
        # Test with real features if available
        if features:
            print(f"\nTesting ML model with real {list(features.keys())[0] if features else 'AAPL'} features...")
            model = CreditScoringModel()
            real_score = model.predict_score(features)
            print(f"Real data score: {real_score}")
        
        print("\n✅ All tests completed successfully!")
        
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
