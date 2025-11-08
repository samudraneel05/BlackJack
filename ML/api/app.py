"""
Flask REST API for Bot Detection ML Service
Provides endpoints for Spring Boot backend integration
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os
import numpy as np

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.supervised_bot_detector import SupervisedBotDetector
from services.ml_bot_detector import MLBotDetector
from services.meta_model import MetaModel
from services.rule_based_detector import RuleBasedDetector
from services.feature_extractor import feature_extractor

app = Flask(__name__)
CORS(app)  # Enable CORS for Spring Boot integration

# Initialize all detectors (3 base models + meta-model)
supervised_detector = SupervisedBotDetector()
ml_detector = MLBotDetector()
meta_model = MetaModel()
rule_detector = RuleBasedDetector()

# Load models on startup
supervised_detector.load_model()
ml_detector.load_model()
meta_model.load_model()


def convert_to_native_types(obj):
    """Convert numpy types to native Python types for JSON serialization"""
    if isinstance(obj, dict):
        return {k: convert_to_native_types(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [convert_to_native_types(item) for item in obj]
    elif isinstance(obj, np.bool_):
        return bool(obj)
    elif isinstance(obj, np.integer):
        return int(obj)
    elif isinstance(obj, np.floating):
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return convert_to_native_types(obj.tolist())
    elif isinstance(obj, (np.str_, bytes)):
        return str(obj)
    else:
        return obj


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Bot Detection ML API (Full Stack)',
        'supervised_model_loaded': supervised_detector.is_trained,
        'isolation_forest_loaded': ml_detector.is_trained,
        'meta_model_loaded': meta_model.is_trained,
        'architecture': '3 Base Models + Meta-Model'
    }), 200


@app.route('/api/detect', methods=['POST'])
def detect_bot():
    """
    Main endpoint for bot detection
    
    Request body:
    {
        "tradeData": {
            "user": "0xABC...",
            "amount": 123.45,
            "reactionTime": 250,
            "timestamp": 1699420800
        },
        "userTrades": [
            {"user": "0xABC...", "amount": 100, "timestamp": 1699420700},
            ...
        ]
    }
    
    Response:
    {
        "prediction": "HUMAN" | "GOOD_BOT" | "BAD_BOT",
        "confidence": 0.95,
        "probabilities": {
            "HUMAN": 0.90,
            "GOOD_BOT": 0.08,
            "BAD_BOT": 0.02
        },
        "isBot": false,
        "botScore": 25,
        "models": {
            "supervised": {...},
            "isolationForest": {...}
        }
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'tradeData' not in data:
            return jsonify({
                'error': 'Missing tradeData in request body'
            }), 400
        
        trade_data = data['tradeData']
        user_trades = data.get('userTrades', [])
        
        # DEBUG LOGGING
        print(f"\n{'='*80}")
        print(f"🔍 BOT DETECTION REQUEST for {trade_data.get('user', 'unknown')}")
        print(f"{'='*80}")
        print(f"Trade Data: amount={trade_data.get('amount')}, reactionTime={trade_data.get('reactionTime')}ms")
        print(f"User Trades: {len(user_trades)} trades")
        if len(user_trades) > 0 and len(user_trades) < 10:
            print(f"First few trades: {user_trades[:3]}")
        
        # =================================================================
        # STEP 0: EXTRACT 9 FEATURES FROM API DATA
        # =================================================================
        
        # Convert API format to 9-feature format
        extracted_features = feature_extractor.extract_features_from_api_data(trade_data, user_trades)
        
        print(f"\n📊 Extracted Features:")
        for key, value in extracted_features.items():
            print(f"   {key}: {value:.2f}")
        
        # =================================================================
        # STEP 1: RUN ALL 3 BASE MODELS
        # =================================================================
        
        # Model 1: Supervised Learning (Random Forest)
        supervised_result = supervised_detector.predict(extracted_features, [])
        
        # Model 2: Isolation Forest (Anomaly Detection)
        isolation_result = ml_detector.predict(extracted_features, [])
        
        # Model 3: Rule-Based Scoring
        rule_result = rule_detector.calculate_bot_score(extracted_features, [])
        rule_score = rule_result['score']
        
        # =================================================================
        # STEP 2: META-MODEL COMBINES ALL OUTPUTS
        # =================================================================
        
        meta_result = meta_model.predict(
            supervised_result,
            isolation_result,
            rule_score,
            rule_result  # Pass full result with good_bot_score and bad_bot_score
        )
        
        # Use meta-model prediction
        final_prediction = meta_result['prediction']
        final_confidence = meta_result['confidence']
        final_probabilities = meta_result['probabilities']
        method = meta_result['method']
        
        # Calculate bot score (hybrid of all models)
        bot_score = (
            isolation_result.get('anomaly_score', 0) * 0.4 +
            rule_score * 0.6
        ) if isolation_result.get('ml_enabled', False) else rule_score
        
        response = {
            'prediction': final_prediction,
            'confidence': final_confidence,
            'probabilities': final_probabilities,
            'isBot': final_prediction != 'HUMAN',
            'botScore': bot_score,
            'method': method,
            'models': {
                'supervised': supervised_result,
                'isolationForest': isolation_result,
                'ruleBased': rule_result
            },
            'metaModel': meta_result,
            'user': trade_data.get('user', 'unknown')
        }
        
        # Convert numpy types to native Python types
        response = convert_to_native_types(response)
        
        return jsonify(response), 200
        
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"ERROR in /api/detect: {error_trace}")
        return jsonify({
            'error': f'Prediction failed: {str(e)}',
            'type': type(e).__name__
        }), 500


@app.route('/api/train/supervised', methods=['POST'])
def train_supervised():
    """
    Train the supervised model
    
    Request body:
    {
        "trainingData": [
            {
                "data": {"user": "0x...", "amount": 100, "reactionTime": 2000, "timestamp": ...},
                "history": [...],
                "label": "HUMAN" | "GOOD_BOT" | "BAD_BOT"
            },
            ...
        ]
    }
    """
    try:
        data = request.get_json()
        training_data = data.get('trainingData', [])
        
        if len(training_data) < 10:
            return jsonify({
                'error': 'Insufficient training data (need at least 10 samples)'
            }), 400
        
        success = supervised_detector.train(training_data)
        
        if success:
            return jsonify({
                'message': 'Model trained successfully',
                'samples': len(training_data),
                'model_path': supervised_detector.model_path
            }), 200
        else:
            return jsonify({
                'error': 'Training failed'
            }), 500
            
    except Exception as e:
        return jsonify({
            'error': f'Training failed: {str(e)}'
        }), 500


@app.route('/api/train/isolation-forest', methods=['POST'])
def train_isolation_forest():
    """
    Train the isolation forest model
    
    Request body:
    {
        "historicalTrades": [
            {
                "data": {"user": "0x...", "amount": 100, "reactionTime": 2000, "timestamp": ...},
                "history": [...]
            },
            ...
        ]
    }
    """
    try:
        data = request.get_json()
        historical_trades = data.get('historicalTrades', [])
        
        if len(historical_trades) < 10:
            return jsonify({
                'error': 'Insufficient training data (need at least 10 samples)'
            }), 400
        
        success = ml_detector.train(historical_trades)
        
        if success:
            return jsonify({
                'message': 'Model trained successfully',
                'samples': len(historical_trades),
                'model_path': ml_detector.model_path
            }), 200
        else:
            return jsonify({
                'error': 'Training failed'
            }), 500
            
    except Exception as e:
        return jsonify({
            'error': f'Training failed: {str(e)}'
        }), 500


@app.route('/api/train/meta-model', methods=['POST'])
def train_meta_model():
    """
    Train the meta-model
    
    Request body:
    {
        "metaTrainingData": [
            {
                "supervised_result": {...},
                "isolation_result": {...},
                "rule_score": 0-100,
                "true_label": "HUMAN" | "GOOD_BOT" | "BAD_BOT"
            },
            ...
        ]
    }
    """
    try:
        data = request.get_json()
        meta_training_data = data.get('metaTrainingData', [])
        
        if len(meta_training_data) < 30:
            return jsonify({
                'error': 'Insufficient training data (need at least 30 samples)'
            }), 400
        
        success = meta_model.train(meta_training_data)
        
        if success:
            return jsonify({
                'message': 'Meta-model trained successfully',
                'samples': len(meta_training_data),
                'model_path': meta_model.model_path
            }), 200
        else:
            return jsonify({
                'error': 'Training failed'
            }), 500
            
    except Exception as e:
        return jsonify({
            'error': f'Training failed: {str(e)}'
        }), 500


@app.route('/api/model/status', methods=['GET'])
def model_status():
    """Get status of loaded models"""
    return jsonify({
        'supervised': {
            'loaded': supervised_detector.is_trained,
            'model_path': supervised_detector.model_path,
            'exists': os.path.exists(supervised_detector.model_path)
        },
        'isolationForest': {
            'loaded': ml_detector.is_trained,
            'model_path': ml_detector.model_path,
            'exists': os.path.exists(ml_detector.model_path)
        },
        'metaModel': {
            'loaded': meta_model.is_trained,
            'model_path': meta_model.model_path,
            'exists': os.path.exists(meta_model.model_path)
        }
    }), 200


if __name__ == '__main__':
    print('🚀 Starting Bot Detection ML API (Full Stack Architecture)...')
    print('📡 Endpoints:')
    print('   POST /api/detect - Detect if user is bot')
    print('   POST /api/train/supervised - Train supervised model')
    print('   POST /api/train/isolation-forest - Train isolation forest')
    print('   POST /api/train/meta-model - Train meta-model')
    print('   GET  /api/model/status - Get model status')
    print('   GET  /health - Health check')
    print('\n🏗️  Architecture:')
    print('   • Random Forest (Supervised)')
    print('   • Isolation Forest (Anomaly Detection)')
    print('   • Rule-Based Scoring')
    print('   • Meta-Model (Learned Stacking)')
    print('\n🔗 API will be available at: http://localhost:5000')
    print('🔗 Spring Boot should call: http://localhost:5000/api/detect')
    print('\n' + '=' * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
