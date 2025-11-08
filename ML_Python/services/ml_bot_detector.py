"""
Machine Learning Bot Detector using Isolation Forest
Implements statistical anomaly detection for bot identification
"""

import numpy as np
import pickle
import os
from sklearn.ensemble import IsolationForest
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class MLBotDetector:
    def __init__(self):
        """Initialize the Isolation Forest Bot Detector"""
        self.model = None
        self.is_trained = False
        self.scaler_stats = {'mean': {}, 'std': {}}
        
        # Feature weights for anomaly scoring
        self.weights = {
            'reaction_time': 0.25,
            'trade_frequency': 0.20,
            'precision': 0.15,
            'burst_ratio': 0.15,
            'hour_coverage': 0.10,
            'avg_interval': 0.10,
            'total_volume': 0.05
        }
        
        # Anomaly threshold (0-100 scale)
        self.anomaly_threshold = 30
        
        self.feature_names = [
            'reaction_time', 'trade_frequency', 'amount', 'precision',
            'hour_coverage', 'burst_ratio', 'avg_interval',
            'total_volume', 'trade_count'
        ]
        
        # Model path
        self.model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
        os.makedirs(self.model_dir, exist_ok=True)
        self.model_path = os.path.join(self.model_dir, 'ml_bot_detector.pkl')
        
        logger.info('🤖 ML Bot Detector initialized (Isolation Forest)')
    
    def extract_features(self, trade_data, user_trades=None):
        """Extract numerical features from trade data"""
        if user_trades is None:
            user_trades = []
        
        features = {
            'reaction_time': trade_data.get('reactionTime', 1000),
            'trade_frequency': 0,
            'amount': float(trade_data.get('amount', 0)),
            'precision': 0,
            'hour_coverage': 0,
            'burst_ratio': 0,
            'avg_interval': 0,
            'total_volume': 0,
            'trade_count': len(user_trades)
        }
        
        # Calculate precision
        amount_str = str(features['amount'])
        if '.' in amount_str:
            features['precision'] = len(amount_str.split('.')[1])
        
        if len(user_trades) > 0:
            # Trade frequency
            time_span = (datetime.now().timestamp() - user_trades[0].get('timestamp', 0))
            if time_span > 0:
                features['trade_frequency'] = (len(user_trades) / time_span) * 3600
            
            # Total volume
            features['total_volume'] = sum(float(t.get('amount', 0)) for t in user_trades)
            
            # Average interval
            if len(user_trades) > 1:
                intervals = []
                for i in range(1, len(user_trades)):
                    intervals.append(user_trades[i].get('timestamp', 0) - user_trades[i-1].get('timestamp', 0))
                features['avg_interval'] = np.mean(intervals)
            
            # Hour coverage
            hours = set(datetime.fromtimestamp(t.get('timestamp', 0)).hour for t in user_trades)
            features['hour_coverage'] = len(hours)
            
            # Burst ratio
            burst_count = 0
            for i in range(1, len(user_trades)):
                if user_trades[i].get('timestamp', 0) - user_trades[i-1].get('timestamp', 0) < 2:
                    burst_count += 1
            features['burst_ratio'] = burst_count / len(user_trades) if len(user_trades) > 0 else 0
        
        return features
    
    def train(self, historical_trades):
        """
        Train the Isolation Forest model
        
        Args:
            historical_trades (list): List of dicts with 'data' and 'history'
            
        Returns:
            bool: Success status
        """
        logger.info('\n' + '=' * 60)
        logger.info('🤖 Training ML Bot Detector (Isolation Forest)')
        logger.info('=' * 60)
        logger.info(f'📊 Training samples: {len(historical_trades)}')
        
        if len(historical_trades) < 10:
            logger.warning('⚠️  Insufficient training data (need at least 10 samples)')
            return False
        
        try:
            # Extract features
            all_features = []
            for trade in historical_trades:
                features = self.extract_features(trade['data'], trade.get('history', []))
                all_features.append([features[name] for name in self.feature_names])
            
            X = np.array(all_features)
            
            # Calculate mean and std for each feature
            logger.info('📈 Calculating statistical parameters...')
            for i, feature_name in enumerate(self.feature_names):
                mean = np.mean(X[:, i])
                std = np.std(X[:, i])
                self.scaler_stats['mean'][feature_name] = mean
                self.scaler_stats['std'][feature_name] = std if std > 0 else 1
                logger.info(f'   📊 {feature_name}: mean={mean:.2f}, std={std:.2f}')
            
            # Train Isolation Forest
            self.model = IsolationForest(
                contamination=0.1,  # Expect 10% anomalies
                random_state=42,
                n_estimators=100
            )
            self.model.fit(X)
            
            self.is_trained = True
            
            # Save model
            self.save_model()
            
            logger.info('✅ ML Model trained successfully!')
            logger.info('🎯 Model uses statistical anomaly detection')
            logger.info('=' * 60 + '\n')
            
            return True
        except Exception as e:
            logger.error(f'❌ Training failed: {e}')
            return False
    
    def predict(self, trade_data, user_trades=None):
        """
        Predict if a trade is anomalous (bot-like)
        
        Args:
            trade_data (dict): Current trade data
            user_trades (list): User's trade history
            
        Returns:
            dict: Prediction results
        """
        if not self.is_trained:
            logger.warning('⚠️  ML model not trained - predictions disabled')
            return {
                'is_anomaly': False,
                'anomaly_score': 0,
                'confidence': 0,
                'ml_enabled': False,
                'reason': 'Model not trained'
            }
        
        try:
            # Extract features
            features = self.extract_features(trade_data, user_trades)
            feature_array = np.array([[features[name] for name in self.feature_names]])
            
            # Calculate z-scores
            z_scores = {}
            weighted_anomaly_score = 0
            
            for i, feature_name in enumerate(self.feature_names):
                if feature_name in self.scaler_stats['mean'] and feature_name in self.weights:
                    mean = self.scaler_stats['mean'][feature_name]
                    std = self.scaler_stats['std'][feature_name]
                    z_score = abs((features[feature_name] - mean) / std)
                    z_scores[feature_name] = z_score
                    weighted_anomaly_score += z_score * self.weights.get(feature_name, 0)
            
            # Normalize to 0-100 scale
            normalized_score = min(weighted_anomaly_score * 10, 100)
            
            # Determine if anomaly
            is_anomaly = normalized_score > self.anomaly_threshold
            
            # Calculate confidence
            confidence = min(abs(normalized_score - self.anomaly_threshold) / 70, 1)
            
            logger.info(f'🔍 ML Prediction:')
            logger.info(f'   📊 Anomaly Score: {normalized_score:.2f}/100')
            logger.info(f'   🎯 Is Anomaly: {"YES ⚠️" if is_anomaly else "NO ✓"}')
            logger.info(f'   💯 Confidence: {confidence * 100:.1f}%')
            
            return {
                'is_anomaly': is_anomaly,
                'anomaly_score': float(normalized_score),
                'confidence': float(confidence),
                'z_scores': {k: float(v) for k, v in z_scores.items()},
                'features': features,
                'ml_enabled': True
            }
        except Exception as e:
            logger.error(f'❌ ML prediction failed: {e}')
            return {
                'is_anomaly': False,
                'anomaly_score': 0,
                'confidence': 0,
                'ml_enabled': False,
                'error': str(e)
            }
    
    def save_model(self):
        """Save the trained model to disk"""
        try:
            model_data = {
                'model': self.model,
                'scaler_stats': self.scaler_stats,
                'weights': self.weights,
                'anomaly_threshold': self.anomaly_threshold,
                'is_trained': self.is_trained,
                'trained_at': datetime.now().isoformat(),
                'algorithm': 'Isolation Forest (Statistical)'
            }
            
            with open(self.model_path, 'wb') as f:
                pickle.dump(model_data, f)
            
            logger.info(f'💾 Model saved to: {self.model_path}')
        except Exception as e:
            logger.error(f'❌ Failed to save model: {e}')
    
    def load_model(self):
        """Load a trained model from disk"""
        try:
            if not os.path.exists(self.model_path):
                logger.warning('⚠️  No saved model found')
                return False
            
            with open(self.model_path, 'rb') as f:
                model_data = pickle.load(f)
            
            self.model = model_data['model']
            self.scaler_stats = model_data['scaler_stats']
            self.weights = model_data.get('weights', self.weights)
            self.anomaly_threshold = model_data.get('anomaly_threshold', self.anomaly_threshold)
            self.is_trained = model_data['is_trained']
            
            logger.info('✅ ML Model loaded successfully')
            logger.info(f"   Trained at: {model_data.get('trained_at', 'Unknown')}")
            logger.info(f"   Algorithm: {model_data.get('algorithm', 'Unknown')}")
            
            return True
        except Exception as e:
            logger.error(f'❌ Failed to load model: {e}')
            return False
