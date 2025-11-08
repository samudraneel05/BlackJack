"""
Supervised Learning Bot Detector
Proper supervised classification using Random Forest
Solves: f(X) -> Y where Y ∈ {HUMAN, GOOD_BOT, BAD_BOT}
"""

import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SupervisedBotDetector:
    def __init__(self):
        """Initialize the Random Forest Bot Detector"""
        self.model = None
        self.scaler = StandardScaler()
        self.is_trained = False
        
        # Random Forest parameters
        self.n_estimators = 15  # Number of trees
        self.max_depth = 8
        self.min_samples_leaf = 10
        
        # Class weights (from reward function)
        self.class_weights = {
            'BAD_BOT': 15.0,   # Most important to catch
            'HUMAN': 10.0,      # Important not to flag incorrectly
            'GOOD_BOT': 3.0     # Baseline
        }
        
        self.classes = ['HUMAN', 'GOOD_BOT', 'BAD_BOT']
        self.feature_names = [
            'reaction_time', 'trade_frequency', 'amount', 'precision',
            'hour_coverage', 'burst_ratio', 'avg_interval',
            'total_volume', 'trade_count'
        ]
        
        # Model path
        self.model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
        os.makedirs(self.model_dir, exist_ok=True)
        self.model_path = os.path.join(self.model_dir, 'supervised_bot_detector.pkl')
        
        logger.info('🎯 Supervised Bot Detector initialized')
        logger.info(f'   Algorithm: Random Forest ({self.n_estimators} trees)')
        logger.info('   Problem Type: Supervised Classification')
    
    def extract_features(self, trade_data, user_trades=None):
        """
        Extract numerical features from trade data
        
        Args:
            trade_data (dict): Current trade information
            user_trades (list): User's historical trades
            
        Returns:
            np.array: Feature vector
        """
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
        
        # Calculate precision (decimal places)
        amount_str = str(features['amount'])
        if '.' in amount_str:
            features['precision'] = len(amount_str.split('.')[1])
        
        if len(user_trades) > 0:
            # Trade frequency (trades per hour)
            time_span = (datetime.now().timestamp() - user_trades[0].get('timestamp', 0))
            if time_span > 0:
                features['trade_frequency'] = (len(user_trades) / time_span) * 3600
            
            # Total volume
            features['total_volume'] = sum(float(t.get('amount', 0)) for t in user_trades)
            
            # Average interval between trades
            if len(user_trades) > 1:
                intervals = []
                for i in range(1, len(user_trades)):
                    intervals.append(user_trades[i].get('timestamp', 0) - user_trades[i-1].get('timestamp', 0))
                features['avg_interval'] = np.mean(intervals)
            
            # Hour coverage (unique hours of trading)
            hours = set(datetime.fromtimestamp(t.get('timestamp', 0)).hour for t in user_trades)
            features['hour_coverage'] = len(hours)
            
            # Burst ratio (% of trades within 1 minute of another)
            burst_count = 0
            for i in range(1, len(user_trades)):
                if user_trades[i].get('timestamp', 0) - user_trades[i-1].get('timestamp', 0) < 60:
                    burst_count += 1
            features['burst_ratio'] = burst_count / (len(user_trades) - 1) if len(user_trades) > 1 else 0
        
        # Convert to array in fixed order
        feature_array = np.array([features[name] for name in self.feature_names])
        return feature_array.reshape(1, -1)
    
    def train(self, training_data):
        """
        Train the Random Forest classifier
        
        Args:
            training_data (list): List of dicts with 'data', 'history', 'label'
            
        Returns:
            bool: Success status
        """
        logger.info('\n' + '=' * 70)
        logger.info('🎯 Training Supervised Bot Detector (Random Forest)')
        logger.info('=' * 70)
        logger.info(f'📊 Training samples: {len(training_data)}')
        
        if len(training_data) < 10:
            logger.warning('⚠️  Insufficient training data (need at least 10 samples)')
            return False
        
        # Extract features and labels
        X = []
        y = []
        
        for sample in training_data:
            features = self.extract_features(sample['data'], sample.get('history', []))
            label = sample.get('label', 'HUMAN')
            X.append(features.flatten())
            y.append(label)
        
        X = np.array(X)
        y = np.array(y)
        
        # Display class distribution
        unique, counts = np.unique(y, return_counts=True)
        logger.info('\n📊 Training Data Distribution:')
        for cls, count in zip(unique, counts):
            logger.info(f'   {cls}: {count} samples ({count/len(y)*100:.1f}%)')
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Create sample weights based on class importance
        sample_weights = np.array([self.class_weights.get(label, 1.0) for label in y])
        
        # Train Random Forest
        logger.info(f'\n🌲 Building Random Forest with {self.n_estimators} trees...')
        self.model = RandomForestClassifier(
            n_estimators=self.n_estimators,
            max_depth=self.max_depth,
            min_samples_leaf=self.min_samples_leaf,
            random_state=42,
            class_weight='balanced'
        )
        
        self.model.fit(X_scaled, y, sample_weight=sample_weights)
        
        # Calculate training accuracy
        train_accuracy = self.model.score(X_scaled, y)
        logger.info(f'\n📈 Training Accuracy: {train_accuracy * 100:.2f}%')
        
        # Feature importance
        feature_importance = dict(zip(self.feature_names, self.model.feature_importances_))
        logger.info('\n🔍 Top 5 Feature Importances:')
        sorted_features = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)[:5]
        for feature, importance in sorted_features:
            logger.info(f'   {feature}: {importance:.4f}')
        
        self.is_trained = True
        
        # Save model
        self.save_model()
        
        logger.info('\n✅ Model trained successfully!')
        logger.info('=' * 70 + '\n')
        
        return True
    
    def predict(self, trade_data, user_trades=None):
        """
        Predict if a trade is from a bot
        
        Args:
            trade_data (dict): Current trade data
            user_trades (list): User's trade history
            
        Returns:
            dict: Prediction results
        """
        if not self.is_trained:
            logger.warning('⚠️  Model not trained - predictions disabled')
            return {
                'prediction': 'HUMAN',
                'confidence': 0.0,
                'probabilities': {'HUMAN': 0.33, 'GOOD_BOT': 0.33, 'BAD_BOT': 0.34},
                'model_trained': False
            }
        
        # Extract features
        features = self.extract_features(trade_data, user_trades)
        features_scaled = self.scaler.transform(features)
        
        # Predict
        prediction = self.model.predict(features_scaled)[0]
        probabilities = self.model.predict_proba(features_scaled)[0]
        
        # Map probabilities to class names
        prob_dict = dict(zip(self.model.classes_, probabilities))
        
        # Ensure all classes are in the dictionary
        for cls in self.classes:
            if cls not in prob_dict:
                prob_dict[cls] = 0.0
        
        confidence = max(probabilities)
        
        logger.info(f'🔍 Prediction for user: {prediction}')
        logger.info(f'   Confidence: {confidence * 100:.1f}%')
        logger.info(f'   Probabilities: {prob_dict}')
        
        return {
            'prediction': prediction,
            'confidence': float(confidence),
            'probabilities': {k: float(v) for k, v in prob_dict.items()},
            'model_trained': True
        }
    
    def save_model(self):
        """Save the trained model to disk"""
        try:
            model_data = {
                'model': self.model,
                'scaler': self.scaler,
                'is_trained': self.is_trained,
                'feature_names': self.feature_names,
                'classes': self.classes,
                'trained_at': datetime.now().isoformat()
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
            self.scaler = model_data['scaler']
            self.is_trained = model_data['is_trained']
            self.feature_names = model_data['feature_names']
            self.classes = model_data['classes']
            
            logger.info('✅ Supervised model loaded successfully')
            logger.info(f"   Trained at: {model_data.get('trained_at', 'Unknown')}")
            
            return True
        except Exception as e:
            logger.error(f'❌ Failed to load model: {e}')
            return False
