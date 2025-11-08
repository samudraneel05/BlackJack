"""
Meta-Model (Stacking Ensemble)
Combines predictions from multiple models using learned weights
Uses scikit-learn's StackingClassifier for optimal model combination
"""

import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class MetaModel:
    def __init__(self):
        """Initialize the Meta-Model (Random Forest - SMART Manager!)"""
        self.model = None
        self.is_trained = False
        self.classes = ['HUMAN', 'GOOD_BOT', 'BAD_BOT']
        
        # Random Forest configuration for meta-model (anti-overfitting)
        self.num_trees = 100  # More trees = better generalization
        self.max_depth = 4    # Shallower = less overfitting (was 6)
        self.min_samples_leaf = 20  # Higher = less overfitting (was 8)
        self.max_features = 'sqrt'  # Limit features per split
        
        # Model path
        self.model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
        os.makedirs(self.model_dir, exist_ok=True)
        self.model_path = os.path.join(self.model_dir, 'meta_model_rf.pkl')
        
        logger.info('🎯 Meta-Model (Random Forest - SMART Manager!) initialized')
        logger.info(f'   Trees: {self.num_trees}, Max Depth: {self.max_depth}')
    
    def extract_meta_features(self, supervised_result, isolation_result, rule_score):
        """
        Extract features from base model outputs
        
        Args:
            supervised_result (dict): Random Forest prediction
            isolation_result (dict): Isolation Forest prediction
            rule_score (float): Rule-based score (0-100)
            
        Returns:
            np.array: Meta-features
        """
        features = []
        
        # Random Forest outputs
        if supervised_result.get('model_trained', False):
            features.append(supervised_result.get('confidence', 0))
            probs = supervised_result.get('probabilities', {})
            features.append(probs.get('HUMAN', 0))
            features.append(probs.get('GOOD_BOT', 0))
            features.append(probs.get('BAD_BOT', 0))
        else:
            features.extend([0, 0.33, 0.33, 0.34])  # Default equal probabilities
        
        # Isolation Forest output (normalized to 0-1)
        if isolation_result.get('ml_enabled', False):
            features.append(isolation_result.get('anomaly_score', 0) / 100)
        else:
            features.append(0)
        
        # Rule-based score (normalized to 0-1)
        features.append(rule_score / 100)
        
        return np.array(features).reshape(1, -1)
    
    def train(self, meta_training_data):
        """
        Train the meta-model using outputs from base models
        
        Args:
            meta_training_data (list): List of dicts with:
                - supervised_result: RF prediction
                - isolation_result: IF prediction  
                - rule_score: Rule-based score
                - true_label: Ground truth label
                
        Returns:
            bool: Success status
        """
        logger.info('\n' + '=' * 70)
        logger.info('🎯 Training Meta-Model (Stacking Ensemble)')
        logger.info('=' * 70)
        logger.info(f'📊 Training samples: {len(meta_training_data)}')
        
        if len(meta_training_data) < 30:
            logger.warning('⚠️  Need at least 30 samples for meta-model training')
            return False
        
        # Extract meta-features and labels
        X = []
        y = []
        
        for sample in meta_training_data:
            features = self.extract_meta_features(
                sample['supervised_result'],
                sample['isolation_result'],
                sample['rule_score']
            )
            X.append(features.flatten())
            y.append(sample['true_label'])
        
        X = np.array(X)
        y = np.array(y)
        
        # Display class distribution
        unique, counts = np.unique(y, return_counts=True)
        logger.info('\n📊 Training Data Distribution:')
        for cls, count in zip(unique, counts):
            logger.info(f'   {cls}: {count} samples ({count/len(y)*100:.1f}%)')
        
        # Train meta-model using Random Forest
        # This learns complex patterns for combining the base models
        logger.info(f'\n🌲 Building Meta-Model Random Forest ({self.num_trees} trees)...')
        
        # Split into train/validation to detect overfitting
        from sklearn.model_selection import train_test_split
        X_train, X_val, y_train, y_val = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        logger.info(f'\n📊 Train/Val Split:')
        logger.info(f'   Training: {len(X_train)} samples')
        logger.info(f'   Validation: {len(X_val)} samples')
        
        self.model = RandomForestClassifier(
            n_estimators=self.num_trees,
            max_depth=self.max_depth,
            min_samples_leaf=self.min_samples_leaf,
            max_features=self.max_features,  # Anti-overfitting
            min_samples_split=40,  # Anti-overfitting
            random_state=42,
            class_weight='balanced',
            oob_score=True  # Out-of-bag score for overfitting check
        )
        
        self.model.fit(X_train, y_train)
        
        # Calculate both training and validation accuracy
        train_accuracy = self.model.score(X_train, y_train)
        val_accuracy = self.model.score(X_val, y_val)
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
        
        # Display feature importance
        logger.info('\n🔍 Meta-Model Feature Importance:')
        feature_names = ['RF_conf', 'RF_HUMAN', 'RF_GOOD', 'RF_BAD', 'IF_score', 'Rule_score']
        feature_importance = dict(zip(feature_names, self.model.feature_importances_))
        sorted_features = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
        for name, importance in sorted_features:
            logger.info(f'   {name}: {importance:.4f}')
        
        self.is_trained = True
        
        # Save model
        self.save_model()
        
        logger.info('\n✅ Meta-model trained successfully!')
        logger.info('=' * 70 + '\n')
        
        return True
    
    def predict(self, supervised_result, isolation_result, rule_score):
        """
        Predict final classification using meta-model
        
        Args:
            supervised_result (dict): RF prediction
            isolation_result (dict): IF prediction
            rule_score (float): Rule-based score
            
        Returns:
            dict: Final prediction with probabilities
        """
        if not self.is_trained:
            # Fallback to supervised if available
            if supervised_result.get('model_trained', False) and supervised_result.get('confidence', 0) > 0.6:
                return {
                    'prediction': supervised_result['prediction'],
                    'confidence': supervised_result['confidence'],
                    'probabilities': supervised_result['probabilities'],
                    'method': 'RF_FALLBACK'
                }
            
            # Simple hybrid fallback
            score = isolation_result.get('anomaly_score', 0) if isolation_result.get('ml_enabled', False) else rule_score
            
            if score >= 80:
                prediction = 'BAD_BOT'
            elif score >= 60:
                prediction = 'GOOD_BOT'
            else:
                prediction = 'HUMAN'
            
            return {
                'prediction': prediction,
                'confidence': 0.5,
                'probabilities': {'HUMAN': 0.4, 'GOOD_BOT': 0.3, 'BAD_BOT': 0.3},
                'method': 'HYBRID_FALLBACK'
            }
        
        # Extract meta-features
        meta_features = self.extract_meta_features(supervised_result, isolation_result, rule_score)
        
        # Predict using trained meta-model
        prediction = self.model.predict(meta_features)[0]
        probabilities = self.model.predict_proba(meta_features)[0]
        
        # Map probabilities to class names
        prob_dict = dict(zip(self.model.classes_, probabilities))
        
        # Ensure all classes are present
        for cls in self.classes:
            if cls not in prob_dict:
                prob_dict[cls] = 0.0
        
        confidence = max(probabilities)
        
        # 🔧 OVERRIDE: If Isolation Forest detects strong anomaly but meta-model says HUMAN,
        # re-evaluate to avoid false negatives (supervised RF is biased toward HUMAN)
        anomaly_score = isolation_result.get('anomaly_score', 0)
        is_anomaly = isolation_result.get('is_anomaly', False)
        
        # Get key features to distinguish genuine human from bot
        # Humans typically have: high trade size variation, low trade frequency, longer sessions
        rf_bad_prob = supervised_result.get('probabilities', {}).get('BAD_BOT', 0)
        rf_good_prob = supervised_result.get('probabilities', {}).get('GOOD_BOT', 0)
        
        if prediction == 'HUMAN' and is_anomaly and anomaly_score >= 70:
            # Strong anomaly detected - but check if it's a false positive
            # Only override if we have bot-like signals beyond just anomaly
            
            should_override = False
            
            # Case 1: High anomaly + high rule score = likely BAD_BOT
            if rule_score >= 20:
                should_override = True
                prediction = 'BAD_BOT'
                confidence = min(0.75, (anomaly_score + rule_score) / 200.0)
                prob_dict = {
                    'BAD_BOT': confidence,
                    'GOOD_BOT': (1 - confidence) * 0.3,
                    'HUMAN': (1 - confidence) * 0.7
                }
            # Case 2: Extreme anomaly (>85) + RF sees significant bot probability
            elif anomaly_score >= 85 and (rf_bad_prob > 0.15 or rf_good_prob > 0.05):
                should_override = True
                if rf_bad_prob > rf_good_prob:
                    prediction = 'BAD_BOT'
                else:
                    prediction = 'GOOD_BOT'
                confidence = min(0.70, anomaly_score / 120.0)
                prob_dict = {
                    prediction: confidence,
                    'HUMAN': (1 - confidence)
                }
                # Distribute remaining probability
                if prediction == 'BAD_BOT':
                    prob_dict['GOOD_BOT'] = (1 - confidence) * 0.2
                    prob_dict['HUMAN'] = (1 - confidence) * 0.8
                else:
                    prob_dict['BAD_BOT'] = (1 - confidence) * 0.3
                    prob_dict['HUMAN'] = (1 - confidence) * 0.7
            # Case 3: Medium-high anomaly (70-84) with moderate bot signals
            elif 70 <= anomaly_score < 85 and rf_bad_prob > 0.20:
                should_override = True
                prediction = 'BAD_BOT'
                confidence = min(0.65, anomaly_score / 110.0)
                prob_dict = {
                    'BAD_BOT': confidence,
                    'GOOD_BOT': (1 - confidence) * 0.2,
                    'HUMAN': (1 - confidence) * 0.8
                }
            
            if should_override:
                logger.info(f'⚠️  Override: Anomaly score {anomaly_score:.1f}/100 detected, meta-model said HUMAN')
                logger.info(f'   → Adjusted to: {prediction} (confidence: {confidence * 100:.1f}%)')
        
        logger.info(f'🎯 Meta-Model Decision: {prediction}')
        logger.info(f'   Confidence: {confidence * 100:.1f}%')
        logger.info(f'   Probabilities: {prob_dict}')
        
        return {
            'prediction': prediction,
            'confidence': float(confidence),
            'probabilities': {k: float(v) for k, v in prob_dict.items()},
            'method': 'META_MODEL',
            'meta_features': meta_features.flatten().tolist()
        }
    
    def save_model(self):
        """Save the trained meta-model to disk"""
        try:
            model_data = {
                'model': self.model,
                'is_trained': self.is_trained,
                'classes': self.classes,
                'trained_at': datetime.now().isoformat(),
                'model_type': 'RandomForestMetaModel',
                'num_trees': self.num_trees,
                'version': '2.0.0'
            }
            
            with open(self.model_path, 'wb') as f:
                pickle.dump(model_data, f)
            
            logger.info(f'💾 Meta-model saved to: {self.model_path}')
        except Exception as e:
            logger.error(f'❌ Failed to save meta-model: {e}')
    
    def load_model(self):
        """Load a trained meta-model from disk"""
        try:
            if not os.path.exists(self.model_path):
                logger.warning('⚠️  No meta-model found')
                return False
            
            with open(self.model_path, 'rb') as f:
                model_data = pickle.load(f)
            
            self.model = model_data['model']
            self.is_trained = model_data['is_trained']
            self.classes = model_data['classes']
            
            logger.info('✅ Meta-model loaded successfully')
            logger.info(f"   Type: {model_data.get('model_type', 'Unknown')}")
            logger.info(f"   Trees: {model_data.get('num_trees', 'Unknown')}")
            logger.info(f"   Trained at: {model_data.get('trained_at', 'Unknown')}")
            
            return True
        except Exception as e:
            logger.error(f'❌ Failed to load meta-model: {e}')
            return False
    
    def get_stats(self):
        """Get meta-model statistics"""
        if not self.is_trained:
            return {'trained': False}
        
        return {
            'trained': True,
            'classes': self.classes,
            'num_trees': self.num_trees,
            'feature_importances': self.model.feature_importances_.tolist() if hasattr(self.model, 'feature_importances_') else None
        }
