"""
Flask REST API for Bot Detection ML Service
Provides endpoints for Spring Boot backend integration
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.supervised_bot_detector import SupervisedBotDetector
from services.ml_bot_detector import MLBotDetector

app = Flask(__name__)
CORS(app)  # Enable CORS for Spring Boot integration

# Initialize detectors
supervised_detector = SupervisedBotDetector()
ml_detector = MLBotDetector()

# Load models on startup
supervised_detector.load_model()
ml_detector.load_model()


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Bot Detection ML API',
        'supervised_model_loaded': supervised_detector.is_trained,
        'isolation_forest_loaded': ml_detector.is_trained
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
        
        # Get predictions from both models
        supervised_result = supervised_detector.predict(trade_data, user_trades)
        isolation_result = ml_detector.predict(trade_data, user_trades)
        
        # Combine results (simple meta-model: prioritize supervised if confident)
        if supervised_result['model_trained'] and supervised_result['confidence'] > 0.6:
            final_prediction = supervised_result['prediction']
            final_confidence = supervised_result['confidence']
            final_probabilities = supervised_result['probabilities']
            method = 'SUPERVISED_RF'
        elif isolation_result['ml_enabled']:
            # Map anomaly score to prediction
            score = isolation_result['anomaly_score']
            if score >= 80:
                final_prediction = 'BAD_BOT'
            elif score >= 60:
                final_prediction = 'GOOD_BOT'
            else:
                final_prediction = 'HUMAN'
            final_confidence = isolation_result['confidence']
            final_probabilities = {
                'HUMAN': 1 - (score / 100),
                'GOOD_BOT': 0.3 if score >= 60 and score < 80 else 0.1,
                'BAD_BOT': score / 100 if score >= 80 else 0.1
            }
            method = 'ISOLATION_FOREST'
        else:
            final_prediction = 'HUMAN'
            final_confidence = 0.5
            final_probabilities = {'HUMAN': 0.7, 'GOOD_BOT': 0.2, 'BAD_BOT': 0.1}
            method = 'FALLBACK'
        
        # Calculate bot score (0-100)
        bot_score = isolation_result.get('anomaly_score', 0) if isolation_result['ml_enabled'] else 30
        
        response = {
            'prediction': final_prediction,
            'confidence': final_confidence,
            'probabilities': final_probabilities,
            'isBot': final_prediction != 'HUMAN',
            'botScore': bot_score,
            'method': method,
            'models': {
                'supervised': supervised_result,
                'isolationForest': isolation_result
            },
            'user': trade_data.get('user', 'unknown')
        }
        
        return jsonify(response), 200
        
    except Exception as e:
        return jsonify({
            'error': f'Prediction failed: {str(e)}'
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
        }
    }), 200


if __name__ == '__main__':
    print('🚀 Starting Bot Detection ML API...')
    print('📡 Endpoints:')
    print('   POST /api/detect - Detect if user is bot')
    print('   POST /api/train/supervised - Train supervised model')
    print('   POST /api/train/isolation-forest - Train isolation forest')
    print('   GET  /api/model/status - Get model status')
    print('   GET  /health - Health check')
    print('\n🔗 API will be available at: http://localhost:5000')
    print('🔗 Spring Boot should call: http://localhost:5000/api/detect')
    print('\n' + '=' * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
