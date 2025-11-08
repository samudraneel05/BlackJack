# 🎯 ML Model Tuning Guide

## Problem: Models Too Conservative

Your ML ensemble is predicting mostly HUMAN even for obvious bots.

### Current Behavior
```
Input: 1ms reaction, 200 trades/min, precise amounts
Output: HUMAN (76%)  ❌ Too conservative!
```

---

## 🔧 Quick Fixes

### Option 1: Lower Bot Score Threshold in Spring Boot

Edit `application.yml`:
```yaml
bot-detection:
  good-bot-min-score: 30  # Was: 60
  bad-bot-min-score: 50   # Was: 80
```

This makes the rule-based system more aggressive (works immediately, no retraining).

---

### Option 2: Retrain ML Models with Aggressive Data

```bash
cd ML
source ../.venv/bin/activate
./RETRAIN_MODELS.sh
```

Then edit `ML/scripts/generate_synthetic_data.py` to make bots more obvious:

```python
# Line ~30: Make BAD_BOT more extreme
if label == 2:  # BAD_BOT
    features['reactionTime'] = random.uniform(10, 100)     # Was: 50-500
    features['tradeFrequency'] = random.uniform(10, 100)   # Was: 5-50
    features['precision'] = random.uniform(80, 95)         # Was: 60-95
```

---

### Option 3: Adjust Meta-Model Probability Thresholds

Edit `ML/api/app.py` around line 180:

```python
def determine_category_from_probabilities(probabilities):
    # More aggressive thresholds
    if probabilities['BAD_BOT'] > 0.25:  # Was: > highest
        return 'BAD_BOT'
    elif probabilities['GOOD_BOT'] > 0.30:
        return 'GOOD_BOT'
    else:
        return 'HUMAN'
```

---

### Option 4: Boost Bot Scores in Conversion

Edit `HybridBotDetectionService.java` line ~90:

```java
// Amplify bot scores from ML
int amplifiedScore = (int) Math.round(mlResult.getBotScore() * 2.5);
return BotAnalysisResult.builder()
    .score(Math.min(100, amplifiedScore))  // Cap at 100
    ...
```

---

## 🎯 Recommended: Combo Approach

1. **Immediate**: Lower Spring Boot thresholds (Option 1)
2. **Short-term**: Adjust probability thresholds (Option 3)
3. **Long-term**: Retrain with better data (Option 2)

---

## 📊 Test After Changes

```bash
# Test with obvious bot
curl -X POST http://localhost:5001/api/detect \
  -H "Content-Type: application/json" \
  -d '{
    "tradeData": {
      "user": "0xBOT",
      "amount": 1000000,
      "reactionTime": 5,
      "timestamp": 1699420800
    },
    "userTrades": [
      {"user": "0xBOT", "amount": 1000000, "timestamp": 1699420000}
    ]
  }'

# Should return: isBot: true, prediction: BAD_BOT
```

---

## 🚨 Current Model Stats

- **Training Data**: 1000 HUMAN, 1000 GOOD_BOT, 1000 BAD_BOT
- **Features**: 9 (reaction time, frequency, precision, etc.)
- **Supervised RF**: 100 trees, max_depth=10
- **Meta-Model**: 100 trees, max_depth=4 (conservative!)

**Issue**: Meta-model is shallow (depth=4) → less aggressive predictions

**Fix**: Edit `train_meta_model.py` line ~40:
```python
meta_model = RandomForestClassifier(
    n_estimators=100,
    max_depth=8,        # Was: 4
    min_samples_split=3,  # Was: 5 (more sensitive)
    random_state=42
)
```

---

## ✅ Success Criteria

After tuning, you should see:
```
Extreme bot input → BAD_BOT (>80% confidence)
Normal bot input → GOOD_BOT (>60% confidence)
Human input → HUMAN (>70% confidence)
```
