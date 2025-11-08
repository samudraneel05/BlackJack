"""
Diagnostic script to understand why meta-model always predicts HUMAN
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.supervised_bot_detector import SupervisedBotDetector
from services.ml_bot_detector import MLBotDetector
from services.meta_model import MetaModel
from services.rule_based_detector import RuleBasedDetector
from services.feature_extractor import feature_extractor
import numpy as np

# Initialize all detectors
print("Initializing detectors...")
supervised_detector = SupervisedBotDetector()
ml_detector = MLBotDetector()
meta_model = MetaModel()
rule_detector = RuleBasedDetector()

# Load models
supervised_detector.load_model()
ml_detector.load_model()
meta_model.load_model()

print("\n" + "="*80)
print("TESTING WITH HIGH ANOMALY SCORE SCENARIO")
print("="*80)

# Simulate a bot-like scenario with high anomaly
test_features = {
    'reactionTime': 50,  # Very fast
    'tradeFrequency': 0.5,  # High frequency
    'precision': 95,  # Very precise
    'tradeSizeVariation': 0.5,  # Low variation
    'cancelRate': 0,
    'orderBookDepth': 100,  # Very deep
    'sessionLength': 10,
    'apiUsage': 50,
    'profitPerTrade': 50
}

print("\n📊 Test Features (Bot-like):")
for key, value in test_features.items():
    print(f"   {key}: {value}")

# Run base models
print("\n🔍 Running Base Models...")

# 1. Supervised
supervised_result = supervised_detector.predict(test_features, [])
print(f"\n1️⃣ Supervised (RF):")
print(f"   Prediction: {supervised_result['prediction']}")
print(f"   Confidence: {supervised_result['confidence']:.2%}")
print(f"   Probabilities: {supervised_result['probabilities']}")

# 2. Isolation Forest
isolation_result = ml_detector.predict(test_features, [])
print(f"\n2️⃣ Isolation Forest:")
print(f"   Anomaly Score: {isolation_result.get('anomaly_score', 0)}/100")
print(f"   Is Anomaly: {isolation_result.get('is_anomaly', False)}")

# 3. Rule-based
rule_result = rule_detector.calculate_bot_score(test_features, [])
rule_score = rule_result['score']
print(f"\n3️⃣ Rule-Based:")
print(f"   Bot Score: {rule_score}/100")
print(f"   Signals: {rule_result.get('signals', [])}")

# Meta-model prediction
print("\n🎯 Meta-Model Prediction:")
meta_result = meta_model.predict(supervised_result, isolation_result, rule_score)
print(f"   Final Prediction: {meta_result['prediction']}")
print(f"   Confidence: {meta_result['confidence']:.2%}")
print(f"   Probabilities: {meta_result['probabilities']}")
print(f"   Method: {meta_result['method']}")

# Extract meta features to see what the model sees
meta_features = meta_model.extract_meta_features(supervised_result, isolation_result, rule_score)
print(f"\n🔬 Meta-Features fed to model:")
feature_names = ['RF_conf', 'RF_HUMAN', 'RF_GOOD', 'RF_BAD', 'IF_score', 'Rule_score']
for name, value in zip(feature_names, meta_features.flatten()):
    print(f"   {name}: {value:.4f}")

# Check model's feature importances
if meta_model.is_trained and hasattr(meta_model.model, 'feature_importances_'):
    print(f"\n📊 Model Feature Importances:")
    for name, importance in zip(feature_names, meta_model.model.feature_importances_):
        print(f"   {name}: {importance:.4f}")

# Test a HUMAN-like scenario
print("\n" + "="*80)
print("TESTING WITH HUMAN-LIKE SCENARIO")
print("="*80)

human_features = {
    'reactionTime': 2500,  # Slower
    'tradeFrequency': 0.05,  # Low frequency
    'precision': 5,  # Low precision
    'tradeSizeVariation': 10,  # High variation
    'cancelRate': 15,
    'orderBookDepth': 2,
    'sessionLength': 1,
    'apiUsage': 0.5,
    'profitPerTrade': 1
}

print("\n📊 Test Features (Human-like):")
for key, value in human_features.items():
    print(f"   {key}: {value}")

supervised_result2 = supervised_detector.predict(human_features, [])
isolation_result2 = ml_detector.predict(human_features, [])
rule_result2 = rule_detector.calculate_bot_score(human_features, [])
meta_result2 = meta_model.predict(supervised_result2, isolation_result2, rule_result2['score'])

print(f"\n🎯 Meta-Model Prediction:")
print(f"   Final Prediction: {meta_result2['prediction']}")
print(f"   Confidence: {meta_result2['confidence']:.2%}")
print(f"   Probabilities: {meta_result2['probabilities']}")

print("\n" + "="*80)
print("DIAGNOSIS COMPLETE")
print("="*80)
