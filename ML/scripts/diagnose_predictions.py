"""
Diagnostic script to understand why meta-model predicts HUMAN for everything
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from services.supervised_bot_detector import SupervisedBotDetector
from services.ml_bot_detector import MLBotDetector
from services.rule_based_detector import RuleBasedDetector
from services.meta_model import MetaModel
from services.feature_extractor import FeatureExtractor
import numpy as np

# Initialize all components
supervised = SupervisedBotDetector()
ml_detector = MLBotDetector()
rule_based = RuleBasedDetector()
meta_model = MetaModel()
feature_extractor = FeatureExtractor()

# Load the trained models
print("Loading trained models...")
supervised.load_model()
ml_detector.load_model()
meta_model.load_model()
print("Models loaded successfully!\n")

print("="*80)
print("DIAGNOSTIC: Testing Model Predictions")
print("="*80)

# Test case 1: Bot-like behavior (fast reaction, high precision, consistent amounts)
bot_like_trades = [
    {"user": "0xtest", "amount": 0.001, "timestamp": 1762633800},
    {"user": "0xtest", "amount": 0.001, "timestamp": 1762633850},  # 50s gap
    {"user": "0xtest", "amount": 0.001, "timestamp": 1762633900},  # 50s gap
    {"user": "0xtest", "amount": 0.001, "timestamp": 1762633950},  # 50s gap
    {"user": "0xtest", "amount": 0.001, "timestamp": 1762634000},  # 50s gap
]

print("\n📊 Test Case 1: Bot-like Pattern (5 trades, 50s intervals, identical amounts)")
print("-" * 80)

# Extract features
trade_data = bot_like_trades[-1]  # Most recent trade
features = feature_extractor.extract_features_from_api_data(trade_data, bot_like_trades)
print("\n🔍 Extracted Features:")
for key, value in features.items():
    print(f"  {key}: {value:.2f}")

# Get predictions from each model
print("\n🤖 Individual Model Predictions:")

# Supervised model
supervised_pred = supervised.predict(features)
print(f"\n  Supervised RF:")
print(f"    Prediction: {supervised_pred['prediction']}")
print(f"    Confidence: {supervised_pred['confidence']:.2%}")
print(f"    Probabilities: {supervised_pred['probabilities']}")

# ML Detector (Isolation Forest)
ml_pred = ml_detector.predict(features)
print(f"\n  Isolation Forest:")
print(f"    Anomaly Score: {ml_pred['anomaly_score']:.2f}")
print(f"    Is Anomaly: {ml_pred['is_anomaly']}")
print(f"    Confidence: {ml_pred['confidence']:.2%}")

# Rule-based
rule_result = rule_based.calculate_bot_score(features)
rule_score = rule_result.get('score', 0)
print(f"\n  Rule-Based:")
print(f"    Score: {rule_score:.2f}/100")

# Prepare meta features
meta_features = {
    'RF_BAD': supervised_pred['probabilities'].get('BAD_BOT', 0),
    'RF_GOOD': supervised_pred['probabilities'].get('GOOD_BOT', 0),
    'RF_HUMAN': supervised_pred['probabilities'].get('HUMAN', 0),
    'RF_conf': supervised_pred['confidence'],
    'IF_score': ml_pred['anomaly_score'] / 100.0,
    'Rule_score': rule_score / 100.0
}

print("\n🎯 Meta-Model Input Features:")
for key, value in meta_features.items():
    print(f"  {key}: {value:.4f}")

# Meta-model prediction (pass the full results, not meta_features dict)
meta_pred = meta_model.predict(supervised_pred, ml_pred, rule_score)
print(f"\n🏆 Final Meta-Model Decision:")
print(f"  Prediction: {meta_pred['prediction']}")
print(f"  Confidence: {meta_pred['confidence']:.2%}")
print(f"  Probabilities:")
for label, prob in meta_pred['probabilities'].items():
    print(f"    {label}: {prob:.2%}")

# Test case 2: Clear human pattern (few trades, varying amounts, long gaps)
print("\n" + "="*80)
print("\n📊 Test Case 2: Human-like Pattern (3 trades, random timing, varying amounts)")
print("-" * 80)

human_like_trades = [
    {"user": "0xhuman", "amount": 0.05, "timestamp": 1762633800},
    {"user": "0xhuman", "amount": 0.12, "timestamp": 1762634500},  # 700s gap
    {"user": "0xhuman", "amount": 0.03, "timestamp": 1762636000},  # 1500s gap
]

features = feature_extractor.extract_features_from_api_data(human_like_trades[-1], human_like_trades)
print("\n🔍 Extracted Features:")
for key, value in features.items():
    print(f"  {key}: {value:.2f}")

supervised_pred = supervised.predict(features)
ml_pred = ml_detector.predict(features)
rule_result = rule_based.calculate_bot_score(features)
rule_score = rule_result.get('score', 0)

print("\n🤖 Individual Model Predictions:")
print(f"\n  Supervised RF: {supervised_pred['prediction']} ({supervised_pred['confidence']:.2%})")
print(f"  Isolation Forest: Anomaly={ml_pred['is_anomaly']}, Score={ml_pred['anomaly_score']:.2f}")
print(f"  Rule-Based: {rule_score:.2f}/100")

meta_features = {
    'RF_BAD': supervised_pred['probabilities'].get('BAD_BOT', 0),
    'RF_GOOD': supervised_pred['probabilities'].get('GOOD_BOT', 0),
    'RF_HUMAN': supervised_pred['probabilities'].get('HUMAN', 0),
    'RF_conf': supervised_pred['confidence'],
    'IF_score': ml_pred['anomaly_score'] / 100.0,
    'Rule_score': rule_score / 100.0
}

meta_pred = meta_model.predict(supervised_pred, ml_pred, rule_score)
print(f"\n🏆 Final Meta-Model Decision: {meta_pred['prediction']} ({meta_pred['confidence']:.2%})")

print("\n" + "="*80)
print("DIAGNOSIS COMPLETE")
print("="*80)
