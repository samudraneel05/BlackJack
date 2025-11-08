"""
Test what the ML model actually predicts with typical blockchain data
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.supervised_bot_detector import SupervisedBotDetector
from services.ml_bot_detector import MLBotDetector
from services.meta_model import MetaModel
from services.rule_based_detector import RuleBasedDetector
from services.feature_extractor import feature_extractor

# Load models
supervised = SupervisedBotDetector()
ml_detector = MLBotDetector()
meta_model = MetaModel()
rule_detector = RuleBasedDetector()

supervised.load_model()
ml_detector.load_model()
meta_model.load_model()

print("\n" + "="*80)
print("TESTING CURRENT ML DETECTION WITH TYPICAL BLOCKCHAIN DATA")
print("="*80)

# Test Case 1: Wallet with FEW trades (typical real-world scenario)
print("\n📊 Test Case 1: Wallet with 3 trades (TYPICAL real-world)")
print("-" * 80)

trade_data_few = {
    'user': '0x1234567890123456789012345678901234567890',
    'amount': 100.5,
    'reactionTime': 2500,  # 2.5 seconds (human-like)
    'timestamp': 1699420800
}

user_trades_few = [
    {'user': '0x1234567890123456789012345678901234567890', 'amount': 100, 'timestamp': 1699420700},
    {'user': '0x1234567890123456789012345678901234567890', 'amount': 95, 'timestamp': 1699420600},
    {'user': '0x1234567890123456789012345678901234567890', 'amount': 110, 'timestamp': 1699420500},
]

# Extract features
features_few = feature_extractor.extract_features_from_api_data(trade_data_few, user_trades_few)
print(f"\nExtracted Features:")
for key, value in features_few.items():
    print(f"  {key}: {value:.2f}")

# Get predictions
supervised_result = supervised.predict(features_few, [])
isolation_result = ml_detector.predict(features_few, [])
rule_result = rule_detector.calculate_bot_score(features_few, [])
final_result = meta_model.predict(supervised_result, isolation_result, rule_result['score'])

print(f"\n🎯 FINAL PREDICTION: {final_result['prediction']}")
print(f"   Confidence: {final_result['confidence']:.2%}")
print(f"   Probabilities:")
print(f"     HUMAN: {final_result['probabilities']['HUMAN']:.2%}")
print(f"     GOOD_BOT: {final_result['probabilities']['GOOD_BOT']:.2%}")
print(f"     BAD_BOT: {final_result['probabilities']['BAD_BOT']:.2%}")

# Test Case 2: Wallet with BOT-LIKE features
print("\n\n📊 Test Case 2: Wallet with bot-like behavior")
print("-" * 80)

trade_data_bot = {
    'user': '0x9999999999999999999999999999999999999999',
    'amount': 1000.123456,  # High precision
    'reactionTime': 50,  # Very fast
    'timestamp': 1699420800
}

user_trades_bot = [
    {'user': '0x9999...', 'amount': 1000.123456, 'timestamp': 1699420800 - i*30}
    for i in range(100)  # 100 trades in 50 minutes = 2 trades/min
]

features_bot = feature_extractor.extract_features_from_api_data(trade_data_bot, user_trades_bot)
print(f"\nExtracted Features:")
for key, value in features_bot.items():
    print(f"  {key}: {value:.2f}")

supervised_result = supervised.predict(features_bot, [])
isolation_result = ml_detector.predict(features_bot, [])
rule_result = rule_detector.calculate_bot_score(features_bot, [])
final_result = meta_model.predict(supervised_result, isolation_result, rule_result['score'])

print(f"\n🎯 FINAL PREDICTION: {final_result['prediction']}")
print(f"   Confidence: {final_result['confidence']:.2%}")
print(f"   Probabilities:")
print(f"     HUMAN: {final_result['probabilities']['HUMAN']:.2%}")
print(f"     GOOD_BOT: {final_result['probabilities']['GOOD_BOT']:.2%}")
print(f"     BAD_BOT: {final_result['probabilities']['BAD_BOT']:.2%}")

print("\n" + "="*80)
print("DIAGNOSIS:")
print("="*80)
print("If Test Case 1 is predicted as HUMAN → Models are working correctly")
print("If Test Case 2 is predicted as HUMAN → Feature extraction problem!")
print("="*80 + "\n")
