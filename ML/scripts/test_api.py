"""
Test script for ML API
Tests the Flask API endpoints
"""

import requests
import time
import json


def test_health():
    """Test health endpoint"""
    print('\n1️⃣ Testing Health Endpoint...')
    response = requests.get('http://localhost:5000/health')
    print(f'   Status: {response.status_code}')
    print(f'   Response: {json.dumps(response.json(), indent=2)}')
    return response.status_code == 200


def test_model_status():
    """Test model status endpoint"""
    print('\n2️⃣ Testing Model Status Endpoint...')
    response = requests.get('http://localhost:5000/api/model/status')
    print(f'   Status: {response.status_code}')
    print(f'   Response: {json.dumps(response.json(), indent=2)}')
    return response.status_code == 200


def test_bot_detection_human():
    """Test bot detection with human trader"""
    print('\n3️⃣ Testing Bot Detection - Human Trader...')
    
    payload = {
        "tradeData": {
            "user": "0x1234567890123456789012345678901234567890",
            "amount": 150.75,
            "reactionTime": 4500,
            "timestamp": int(time.time())
        },
        "userTrades": [
            {"user": "0x1234...", "amount": 100, "timestamp": int(time.time()) - 7200},
            {"user": "0x1234...", "amount": 120, "timestamp": int(time.time()) - 3600},
            {"user": "0x1234...", "amount": 150.75, "timestamp": int(time.time()) - 1800}
        ]
    }
    
    response = requests.post('http://localhost:5000/api/detect', json=payload)
    print(f'   Status: {response.status_code}')
    
    if response.status_code == 200:
        result = response.json()
        print(f'   Prediction: {result["prediction"]}')
        print(f'   Confidence: {result["confidence"] * 100:.1f}%')
        print(f'   Is Bot: {result["isBot"]}')
        print(f'   Bot Score: {result["botScore"]:.1f}')
        return result["prediction"] == "HUMAN"
    
    return False


def test_bot_detection_bad_bot():
    """Test bot detection with bad bot"""
    print('\n4️⃣ Testing Bot Detection - Bad Bot...')
    
    # Create many rapid trades (bot-like behavior)
    now = int(time.time())
    user_trades = []
    for i in range(100):
        user_trades.append({
            "user": "0x9999...",
            "amount": 25.123456,
            "timestamp": now - (100 - i) * 36  # Every 36 seconds
        })
    
    payload = {
        "tradeData": {
            "user": "0x9999999999999999999999999999999999999999",
            "amount": 25.123456,
            "reactionTime": 45,  # Very fast
            "timestamp": now
        },
        "userTrades": user_trades
    }
    
    response = requests.post('http://localhost:5000/api/detect', json=payload)
    print(f'   Status: {response.status_code}')
    
    if response.status_code == 200:
        result = response.json()
        print(f'   Prediction: {result["prediction"]}')
        print(f'   Confidence: {result["confidence"] * 100:.1f}%')
        print(f'   Is Bot: {result["isBot"]}')
        print(f'   Bot Score: {result["botScore"]:.1f}')
        return result["isBot"] == True
    
    return False


def test_bot_detection_good_bot():
    """Test bot detection with good bot (market maker)"""
    print('\n5️⃣ Testing Bot Detection - Good Bot...')
    
    now = int(time.time())
    user_trades = []
    for i in range(30):
        user_trades.append({
            "user": "0x8888...",
            "amount": 500 + i * 10,
            "timestamp": now - (30 - i) * 300  # Every 5 minutes
        })
    
    payload = {
        "tradeData": {
            "user": "0x8888888888888888888888888888888888888888",
            "amount": 500.50,
            "reactionTime": 120,
            "timestamp": now
        },
        "userTrades": user_trades
    }
    
    response = requests.post('http://localhost:5000/api/detect', json=payload)
    print(f'   Status: {response.status_code}')
    
    if response.status_code == 200:
        result = response.json()
        print(f'   Prediction: {result["prediction"]}')
        print(f'   Confidence: {result["confidence"] * 100:.1f}%')
        print(f'   Is Bot: {result["isBot"]}')
        print(f'   Bot Score: {result["botScore"]:.1f}')
        return True
    
    return False


def main():
    print('=' * 70)
    print('🧪 ML API Test Suite')
    print('=' * 70)
    print('\n⚠️  Make sure the API is running: python api/app.py')
    
    input('\nPress Enter to start tests...')
    
    results = []
    
    # Run tests
    results.append(('Health Check', test_health()))
    results.append(('Model Status', test_model_status()))
    results.append(('Human Detection', test_bot_detection_human()))
    results.append(('Bad Bot Detection', test_bot_detection_bad_bot()))
    results.append(('Good Bot Detection', test_bot_detection_good_bot()))
    
    # Summary
    print('\n' + '=' * 70)
    print('📊 Test Summary')
    print('=' * 70)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = '✅ PASS' if result else '❌ FAIL'
        print(f'{status} - {test_name}')
    
    print(f'\n📈 Results: {passed}/{total} tests passed ({passed/total*100:.0f}%)')
    
    if passed == total:
        print('\n🎉 All tests passed! API is working correctly!')
    else:
        print('\n⚠️  Some tests failed. Check the API logs.')
    
    print('=' * 70 + '\n')


if __name__ == '__main__':
    try:
        main()
    except requests.exceptions.ConnectionError:
        print('\n❌ Error: Cannot connect to API')
        print('   Make sure the API is running: python api/app.py')
    except Exception as e:
        print(f'\n❌ Error: {e}')
