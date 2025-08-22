import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
# import shap  # Temporarily disabled due to NumPy 2.0 compatibility
import joblib
from typing import Dict, List, Tuple, Optional
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class CreditScoringModel:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names = []
        self.explainer = None
        self.is_trained = False
        
        # Define feature importance weights for synthetic scoring
        self.feature_weights = {
            'debt_to_equity': -0.15,
            'current_ratio': 0.12,
            'return_on_equity': 0.10,
            'profit_margins': 0.08,
            'vol_30d': -0.12,
            'ret_30d': 0.10,
            'news_sentiment_mean': 0.08,
            'beta': -0.05,
            'rsi': 0.03,
            'operating_margins': 0.06,
            'revenue_growth': 0.05,
            'quick_ratio': 0.08,
            'price_to_book': -0.03,
            'ma_ratio': 0.04
        }
    
    def generate_synthetic_training_data(self, n_samples: int = 1000) -> Tuple[pd.DataFrame, np.ndarray]:
        """Generate synthetic training data for demonstration"""
        np.random.seed(42)
        
        # Generate synthetic features
        data = {
            'debt_to_equity': np.random.lognormal(0, 0.5, n_samples),
            'current_ratio': np.random.lognormal(0.5, 0.3, n_samples),
            'return_on_equity': np.random.normal(0.12, 0.08, n_samples),
            'profit_margins': np.random.normal(0.15, 0.1, n_samples),
            'vol_30d': np.random.lognormal(-2, 0.5, n_samples),
            'ret_30d': np.random.normal(0.02, 0.15, n_samples),
            'news_sentiment_mean': np.random.normal(0, 0.3, n_samples),
            'beta': np.random.normal(1.0, 0.4, n_samples),
            'rsi': np.random.uniform(20, 80, n_samples),
            'operating_margins': np.random.normal(0.2, 0.1, n_samples),
            'revenue_growth': np.random.normal(0.05, 0.2, n_samples),
            'quick_ratio': np.random.lognormal(0.3, 0.3, n_samples),
            'price_to_book': np.random.lognormal(1, 0.5, n_samples),
            'ma_ratio': np.random.normal(1.0, 0.1, n_samples)
        }
        
        df = pd.DataFrame(data)
        
        # Generate target variable based on weighted features
        scores = np.zeros(n_samples)
        for feature, weight in self.feature_weights.items():
            if feature in df.columns:
                # Normalize feature to 0-1 range for scoring
                feature_norm = (df[feature] - df[feature].min()) / (df[feature].max() - df[feature].min())
                if weight < 0:  # Negative features should be inverted
                    feature_norm = 1 - feature_norm
                scores += weight * feature_norm
        
        # Add noise and normalize to 0-1 range
        scores += np.random.normal(0, 0.1, n_samples)
        scores = (scores - scores.min()) / (scores.max() - scores.min())
        scores = np.clip(scores, 0, 1)
        
        return df, scores
    
    def train_model(self, X: pd.DataFrame = None, y: np.ndarray = None):
        """Train the credit scoring model"""
        try:
            if X is None or y is None:
                # Use synthetic data for training
                X, y = self.generate_synthetic_training_data()
                logger.info("Using synthetic training data")
            
            self.feature_names = list(X.columns)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Scale features
            X_train_scaled = self.scaler.fit_transform(X_train)
            X_test_scaled = self.scaler.transform(X_test)
            
            # Train ensemble model
            rf_model = RandomForestRegressor(n_estimators=100, random_state=42)
            gb_model = GradientBoostingRegressor(n_estimators=100, random_state=42)
            
            rf_model.fit(X_train_scaled, y_train)
            gb_model.fit(X_train_scaled, y_train)
            
            # Create ensemble
            rf_pred = rf_model.predict(X_test_scaled)
            gb_pred = gb_model.predict(X_test_scaled)
            ensemble_pred = 0.6 * rf_pred + 0.4 * gb_pred
            
            # Use the better performing model
            rf_score = r2_score(y_test, rf_pred)
            gb_score = r2_score(y_test, gb_pred)
            ensemble_score = r2_score(y_test, ensemble_pred)
            
            if ensemble_score >= max(rf_score, gb_score):
                self.model = {'rf': rf_model, 'gb': gb_model, 'type': 'ensemble'}
            elif rf_score > gb_score:
                self.model = rf_model
            else:
                self.model = gb_model
            
            # Create SHAP explainer (disabled for NumPy 2.0 compatibility)
            self.explainer = None
            
            self.is_trained = True
            
            logger.info(f"Model trained successfully. R² scores - RF: {rf_score:.3f}, GB: {gb_score:.3f}, Ensemble: {ensemble_score:.3f}")
            
        except Exception as e:
            logger.error(f"Error training model: {e}")
            self.is_trained = False
    
    def predict_score(self, features: Dict) -> float:
        """Predict credit score for given features"""
        try:
            if not self.is_trained:
                self.train_model()
            
            # Create feature vector
            feature_vector = []
            for feature_name in self.feature_names:
                feature_vector.append(features.get(feature_name, 0))
            
            X = np.array(feature_vector).reshape(1, -1)
            X_scaled = self.scaler.transform(X)
            
            if isinstance(self.model, dict) and self.model['type'] == 'ensemble':
                rf_pred = self.model['rf'].predict(X_scaled)[0]
                gb_pred = self.model['gb'].predict(X_scaled)[0]
                score = 0.6 * rf_pred + 0.4 * gb_pred
            else:
                score = self.model.predict(X_scaled)[0]
            
            return float(np.clip(score, 0, 1))
            
        except Exception as e:
            logger.error(f"Error predicting score: {e}")
            # Fallback to simple weighted scoring
            return self._simple_score(features)
    
    def get_feature_importance(self, features: Dict) -> List[Dict]:
        """Get feature importance for given features"""
        try:
            # Use simple feature importance since SHAP is disabled
            return self._simple_feature_importance(features)
            
        except Exception as e:
            logger.error(f"Error getting feature importance: {e}")
            return self._simple_feature_importance(features)
    
    def _simple_score(self, features: Dict) -> float:
        """Simple weighted scoring fallback"""
        score = 0.5  # Base score
        
        for feature, weight in self.feature_weights.items():
            value = features.get(feature, 0)
            if feature == 'debt_to_equity':
                # Lower debt-to-equity is better
                normalized_value = max(0, 1 - (value / 2))
            elif feature == 'vol_30d':
                # Lower volatility is better
                normalized_value = max(0, 1 - (value * 10))
            elif feature in ['current_ratio', 'quick_ratio']:
                # Ratios around 1-2 are good
                normalized_value = max(0, 1 - abs(value - 1.5) / 1.5)
            elif feature == 'rsi':
                # RSI between 30-70 is good
                if 30 <= value <= 70:
                    normalized_value = 1
                else:
                    normalized_value = max(0, 1 - abs(value - 50) / 50)
            else:
                # For other features, assume positive values are good
                normalized_value = max(0, min(1, value * 2))
            
            score += weight * normalized_value
        
        return float(np.clip(score, 0, 1))
    
    def _simple_feature_importance(self, features: Dict) -> List[Dict]:
        """Simple feature importance fallback"""
        importance_list = []
        
        for feature, weight in self.feature_weights.items():
            value = features.get(feature, 0)
            contribution = weight * value
            
            importance_list.append({
                'feature': feature,
                'contribution': contribution,
                'value': value
            })
        
        # Sort by absolute contribution
        importance_list.sort(key=lambda x: abs(x['contribution']), reverse=True)
        
        return importance_list[:10]
    
    def save_model(self, filepath: str):
        """Save the trained model"""
        try:
            model_data = {
                'model': self.model,
                'scaler': self.scaler,
                'feature_names': self.feature_names,
                'is_trained': self.is_trained
            }
            joblib.dump(model_data, filepath)
            logger.info(f"Model saved to {filepath}")
        except Exception as e:
            logger.error(f"Error saving model: {e}")
    
    def load_model(self, filepath: str):
        """Load a trained model"""
        try:
            model_data = joblib.load(filepath)
            self.model = model_data['model']
            self.scaler = model_data['scaler']
            self.feature_names = model_data['feature_names']
            self.is_trained = model_data['is_trained']
            
            # Recreate explainer (disabled for NumPy 2.0 compatibility)
            self.explainer = None
            
            logger.info(f"Model loaded from {filepath}")
        except Exception as e:
            logger.error(f"Error loading model: {e}")
            self.is_trained = False
