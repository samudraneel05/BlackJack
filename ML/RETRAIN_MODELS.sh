#!/bin/bash
# Retrain ML models with more aggressive bot detection
set -e

echo "🔄 Retraining ML Models for Better Bot Detection"
echo "================================================"

cd "$(dirname "$0")"

# Activate virtual environment
source ../.venv/bin/activate

echo ""
echo "📊 Step 1: Generating aggressive training data..."
cd scripts
python3 generate_synthetic_data.py

echo ""
echo "🌲 Step 2: Training Random Forest (Supervised)..."
python3 train_supervised.py

echo ""
echo "🔍 Step 3: Training Isolation Forest (Anomaly Detection)..."
python3 -c "
from services.ml_bot_detector import MLBotDetector
import json

# Load training data
with open('../training_data.json', 'r') as f:
    data = json.load(f)

detector = MLBotDetector()
features = [d['features'] for d in data]
detector.model.fit(features)
detector.save_model()
print('✅ Isolation Forest trained and saved')
"

echo ""
echo "🧠 Step 4: Training Meta-Model (Stacking Ensemble)..."
python3 train_meta_model.py

echo ""
echo "✅ All models retrained!"
echo ""
echo "🔄 Restart Flask API to load new models:"
echo "   cd ML && python3 api/app.py"
