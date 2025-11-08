# ML Bot Detection Service

## Architecture
- **3 Base Models + Meta-Model (Stacking Ensemble)**
  1. Random Forest (Supervised Learning)
  2. Isolation Forest (Anomaly Detection)  
  3. Rule-Based Scoring System
  4. Meta-Model (Random Forest) - Combines all 3

## Setup

### 1. Install Dependencies
```bash
cd ML
pip3 install -r requirements.txt
```

### 2. Start Flask API
```bash
python3 api/app.py
```

The API will run on `http://localhost:5000`

### 3. Test the API
```bash
# Health check
curl http://localhost:5000/health

# Model status
curl http://localhost:5000/api/model/status

# Test prediction
curl -X POST http://localhost:5000/api/detect \
  -H "Content-Type: application/json" \
  -d '{"tradeData": {"user": "0x123", "amount": 100, "reactionTime": 1000, "timestamp": 1699420800}, "userTrades": []}'
```

## Models

Pre-trained models are located in `models/`:
- `supervised_bot_detector.pkl` (341 KB)
- `ml_bot_detector.pkl` (1.3 MB)
- `meta_model_rf.pkl` (189 KB)

## Integration with Spring Boot

Spring Boot backend calls this Flask API via `MLBotDetectionService.java`:
- **Endpoint**: `http://localhost:5000/api/detect`
- **Strategy**: ML-first with rule-based fallback
- **Circuit Breaker**: Auto-disables after 3 failures for 60 seconds

## API Endpoints

### `GET /health`
Health check - returns service status and model loading state

### `POST /api/detect`
Bot detection prediction
```json
{
  "tradeData": {
    "user": "0xABC...",
    "amount": 123.45,
    "reactionTime": 250,
    "timestamp": 1699420800
  },
  "userTrades": [...]
}
```

Returns:
```json
{
  "prediction": "HUMAN|GOOD_BOT|BAD_BOT",
  "confidence": 0.95,
  "probabilities": {...},
  "isBot": false,
  "botScore": 25,
  "method": "META_MODEL"
}
```

### `GET /api/model/status`
Get status of all loaded models

## Training

Models can be retrained using scripts in `scripts/`:
- `train_supervised.py` - Train Random Forest
- `train_meta_model.py` - Train meta-model
- `generate_synthetic_data.py` - Generate training data
