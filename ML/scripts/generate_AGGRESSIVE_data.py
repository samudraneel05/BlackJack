"""
Generate AGGRESSIVE training data with CLEAR separation
No more bullshit overlap - bots LOOK LIKE BOTS
"""
import json
import random

def generate_aggressive_data():
    data = []
    
    # 1000 CLEAR HUMANS - slow, varied, inconsistent
    for i in range(1000):
        data.append({
            'features': {
                'reactionTime': random.uniform(2000, 8000),  # 2-8 seconds (humans are slow!)
                'tradeFrequency': random.uniform(0.01, 0.3),  # Low frequency
                'precision': random.uniform(5, 40),  # Low precision
                'tradeSizeVariation': random.uniform(40, 90),  # High variation (erratic)
                'cancelRate': random.uniform(5, 25),  # Low cancel rate
                'orderBookDepth': random.uniform(1, 5),  # Shallow
                'sessionLength': random.uniform(10, 120),  # Short sessions
                'apiUsage': 0,  # No API
                'profitPerTrade': random.uniform(-20, 50)
            },
            'label': 0  # HUMAN
        })
    
    # 1000 GOOD BOTS - fast, precise, consistent, HIGH LIQUIDITY
    for i in range(1000):
        data.append({
            'features': {
                'reactionTime': random.uniform(100, 500),  # Fast but not instant
                'tradeFrequency': random.uniform(1, 5),  # Medium-high frequency
                'precision': random.uniform(70, 90),  # High precision
                'tradeSizeVariation': random.uniform(5, 20),  # Low variation (consistent)
                'cancelRate': random.uniform(30, 60),  # Medium-high cancel
                'orderBookDepth': random.uniform(20, 50),  # Deep (market maker)
                'sessionLength': random.uniform(300, 1440),  # Long sessions
                'apiUsage': 1,  # Uses API
                'profitPerTrade': random.uniform(5, 30)  # Profitable
            },
            'label': 1  # GOOD_BOT
        })
    
    # 1000 BAD BOTS - INSTANT, EXTREME, OBVIOUS
    for i in range(1000):
        data.append({
            'features': {
                'reactionTime': random.uniform(1, 100),  # INSTANT (1-100ms)
                'tradeFrequency': random.uniform(10, 100),  # EXTREME frequency
                'precision': random.uniform(90, 99),  # ULTRA precise
                'tradeSizeVariation': random.uniform(1, 5),  # ZERO variation
                'cancelRate': random.uniform(70, 95),  # HIGH cancel (MEV)
                'orderBookDepth': random.uniform(30, 100),  # Deep scanning
                'sessionLength': random.uniform(600, 1440),  # 24/7
                'apiUsage': 1,  # Uses API
                'profitPerTrade': random.uniform(-5, 15)  # MEV profit
            },
            'label': 2  # BAD_BOT
        })
    
    # Shuffle
    random.shuffle(data)
    
    return data

if __name__ == '__main__':
    print('🔥 Generating AGGRESSIVE training data with CLEAR separation...')
    data = generate_aggressive_data()
    
    with open('training_data.json', 'w') as f:
        json.dump(data, f)
    
    print(f'✅ Generated {len(data)} samples')
    print('   HUMAN: 2000-8000ms reaction, low precision')
    print('   GOOD_BOT: 100-500ms reaction, high precision')
    print('   BAD_BOT: 1-100ms reaction, ULTRA precision')
    print('\n💪 NO MORE OVERLAP - MODELS WILL LEARN!')
