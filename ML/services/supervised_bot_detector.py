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
        
        # Random Forest parameters (anti-overfitting)
        self.n_estimators = 100  # More trees = better generalization
        self.max_depth = 6       # Shallower = less overfitting
        self.min_samples_leaf = 15  # Higher = less overfitting
        self.max_features = 'sqrt'  # Limit features per split
        
        # Class weights (from reward function)
        self.class_weights = {
            'BAD_BOT': 15.0,   # Most important to catch
            'HUMAN': 10.0,      # Important not to flag incorrectly
            'GOOD_BOT': 3.0     # Baseline
        }
        
        self.classes = ['HUMAN', 'GOOD_BOT', 'BAD_BOT']
        self.feature_names = [
            'reactionTime', 'tradeFrequency', 'precision', 'tradeSizeVariation',
            'cancelRate', 'orderBookDepth', 'sessionLength',
            'apiUsage', 'profitPerTrade'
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
        With synthetic data, features are already in the dict
        
        Args:
            trade_data (dict): Trade features dictionary
            user_trades (list): User's historical trades (not used with synthetic data)
            
        Returns:
            np.array: Feature vector
        """
        if user_trades is None:
            user_trades = []
        
        # Features are already extracted in synthetic data
        # Just ensure all required features are present with defaults
        features = {}
        for feature_name in self.feature_names:
            features[feature_name] = trade_data.get(feature_name, 0)
        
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
        
        # Split into train/validation
        from sklearn.model_selection import train_test_split
        X_train, X_val, y_train, y_val = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        logger.info(f'\n📊 Train/Val Split:')
        logger.info(f'   Training: {len(X_train)} samples')
        logger.info(f'   Validation: {len(X_val)} samples')
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_val_scaled = self.scaler.transform(X_val)
        
        # Create sample weights based on class importance
        sample_weights = np.array([self.class_weights.get(label, 1.0) for label in y_train])
        
        # Train Random Forest
        logger.info(f'\n🌲 Building Random Forest with {self.n_estimators} trees...')
        self.model = RandomForestClassifier(
            n_estimators=self.n_estimators,
            max_depth=self.max_depth,
            min_samples_leaf=self.min_samples_leaf,
            max_features=self.max_features,  # Anti-overfitting
            min_samples_split=30,  # Anti-overfitting
            random_state=42,
            class_weight='balanced',
            oob_score=True  # Out-of-bag score
        )
        
        self.model.fit(X_train_scaled, y_train, sample_weight=sample_weights)
        
        # Calculate both training and validation accuracy
        train_accuracy = self.model.score(X_train_scaled, y_train)
        val_accuracy = self.model.score(X_val_scaled, y_val)
        oob_accuracy = self.model.oob_score_
        
        logger.info(f'\n📈 Model Performance:')
        logger.info(f'   Training Accuracy: {train_accuracy * 100:.2f}%')
        logger.info(f'   Validation Accuracy: {val_accuracy * 100:.2f}%')
        logger.info(f'   OOB Score: {oob_accuracy * 100:.2f}%')
        
        # Check for overfitting
        gap = train_accuracy - val_accuracy
        if gap > 0.05:
            logger.warning(f'⚠️  Overfitting detected! Gap: {gap * 100:.2f}%')
        else:
            logger.info(f'✅ Good generalization! Gap: {gap * 100:.2f}%')
        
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
