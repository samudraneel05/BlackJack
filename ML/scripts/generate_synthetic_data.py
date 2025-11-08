"""
Synthetic Data Generator for Bot Detection
Creates realistic training data with overlapping personas
"""

import json
import random
import math


# --- Configuration ---
TOTAL_SAMPLES = 3000  # Total data points to generate
OUTPUT_FILE = 'training_data.json'
LABELS = {
    'NORMAL': 0,
    'GOOD_BOT': 1,
    'BAD_BOT': 2,
}


# --- Helper Functions ---

def gaussian_random(mean, std_dev):
    """
    Generates a random number with Gaussian distribution.
    Uses Box-Muller transform.
    """
    u = 0
    v = 0
    while u == 0:
        u = random.random()
    while v == 0:
        v = random.random()
    num = math.sqrt(-2.0 * math.log(u)) * math.cos(2.0 * math.pi * v)
    return num * std_dev + mean


def random_int(min_val, max_val):
    """Generates a random integer between min and max (inclusive)"""
    return random.randint(min_val, max_val)


def clamp(val, min_val, max_val):
    """Clamps a number between min and max value"""
    return max(min_val, min(val, max_val))


# --- Persona Generators ---

def create_normal_human():
    """
    Persona 1: The 'NORMAL' Human Trader
    NEW: 20% of humans are "tech-savvy" and look like GOOD_BOTS.
    """
    is_tech_savvy = random.random() < 0.2  # 20% are fast
    
    if is_tech_savvy:
        # This human looks a LOT like a GOOD_BOT
        reaction_time = clamp(gaussian_random(150, 50), 50, 400)
        trade_frequency = clamp(gaussian_random(1, 0.5), 0.5, 3)
        precision = clamp(gaussian_random(60, 10), 40, 80)
        trade_size_variation = clamp(gaussian_random(30, 10), 10, 50)
        cancel_rate = clamp(gaussian_random(15, 5), 5, 30)
        order_book_depth = clamp(gaussian_random(10, 5), 2, 20)
        session_length = clamp(gaussian_random(120, 60), 30, 300)
        api_usage = 1
        profit_per_trade = clamp(gaussian_random(15, 10), -30, 60)
    else:
        # Classic slow, erratic human
        reaction_time = clamp(gaussian_random(1500, 800), 250, 5000)
        trade_frequency = clamp(gaussian_random(0.1, 0.1), 0.01, 0.5)
        precision = clamp(gaussian_random(25, 10), 5, 45)
        trade_size_variation = clamp(gaussian_random(50, 20), 10, 90)
        cancel_rate = clamp(gaussian_random(10, 5), 1, 30)
        order_book_depth = clamp(gaussian_random(2, 1), 1, 5)
        session_length = clamp(gaussian_random(60, 30), 10, 180)
        api_usage = 0
        profit_per_trade = clamp(gaussian_random(20, 10), -50, 100)
    
    return {
        'features': {
            'reactionTime': reaction_time,
            'tradeFrequency': trade_frequency,
            'precision': precision,
            'tradeSizeVariation': trade_size_variation,
            'cancelRate': cancel_rate,
            'orderBookDepth': order_book_depth,
            'sessionLength': session_length,
            'apiUsage': api_usage,
            'profitPerTrade': profit_per_trade
        },
        'label': LABELS['NORMAL']
    }


def create_bad_bot():
    """
    Persona 2: The 'BAD_BOT' (Scraper / Spammer)
    NEW: 15% of bad bots are "stealthy" and look like NORMAL humans.
    """
    is_stealthy = random.random() < 0.15  # 15% try to hide
    
    if is_stealthy:
        # This bot looks like a NORMAL human with subtle tells
        reaction_time = clamp(gaussian_random(800, 300), 300, 2000)
        trade_frequency = clamp(gaussian_random(0.5, 0.2), 0.1, 1)
        precision = clamp(gaussian_random(90, 5), 80, 99)  # Too precise!
        trade_size_variation = clamp(gaussian_random(10, 3), 5, 20)  # Too consistent
        cancel_rate = clamp(gaussian_random(20, 5), 10, 35)
        order_book_depth = clamp(gaussian_random(5, 2), 1, 10)
        session_length = clamp(gaussian_random(1440, 100), 60, 1440)  # 24/7
        api_usage = 1
        profit_per_trade = clamp(gaussian_random(2, 1), -5, 10)
    else:
        # Classic obvious bad bot
        reaction_time = clamp(gaussian_random(10, 5), 1, 50)
        trade_frequency = clamp(gaussian_random(30 * 60, 10 * 60), 10 * 60, 100 * 60)
        precision = clamp(gaussian_random(95, 3), 85, 99)
        trade_size_variation = clamp(gaussian_random(5, 2), 1, 10)
        cancel_rate = clamp(gaussian_random(80, 10), 60, 95)
        order_book_depth = clamp(gaussian_random(50, 10), 20, 100)
        session_length = clamp(gaussian_random(1440, 100), 60, 1440)
        api_usage = 1
        profit_per_trade = clamp(gaussian_random(1, 1), -5, 10)
    
    return {
        'features': {
            'reactionTime': reaction_time,
            'tradeFrequency': trade_frequency,
            'precision': precision,
            'tradeSizeVariation': trade_size_variation,
            'cancelRate': cancel_rate,
            'orderBookDepth': order_book_depth,
            'sessionLength': session_length,
            'apiUsage': api_usage,
            'profitPerTrade': profit_per_trade
        },
        'label': LABELS['BAD_BOT']
    }


def create_good_bot():
    """
    Persona 3: The 'GOOD_BOT' (Market Maker / Pro)
    This overlaps with both classes - the "hard" case.
    """
    # Fast but respects network latency
    reaction_time = clamp(gaussian_random(100, 40), 30, 300)
    
    # High frequency but strategic
    trade_frequency = clamp(gaussian_random(3, 2), 0.5, 10)
    
    # High precision but not perfect
    precision = clamp(gaussian_random(70, 15), 40, 95)
    
    # Other features
    trade_size_variation = clamp(gaussian_random(20, 5), 10, 40)
    cancel_rate = clamp(gaussian_random(25, 10), 5, 50)
    order_book_depth = clamp(gaussian_random(20, 5), 5, 50)
    session_length = clamp(gaussian_random(240, 60), 30, 720)
    api_usage = 1
    profit_per_trade = clamp(gaussian_random(10, 5), -20, 40)
    
    return {
        'features': {
            'reactionTime': reaction_time,
            'tradeFrequency': trade_frequency,
            'precision': precision,
            'tradeSizeVariation': trade_size_variation,
            'cancelRate': cancel_rate,
            'orderBookDepth': order_book_depth,
            'sessionLength': session_length,
            'apiUsage': api_usage,
            'profitPerTrade': profit_per_trade
        },
        'label': LABELS['GOOD_BOT']
    }


# --- Main Execution ---
def generate_data():
    data = []
    samples_per_class = TOTAL_SAMPLES // 3
    
    print(f'Generating {TOTAL_SAMPLES} "hybrid persona" samples...')
    
    for i in range(samples_per_class):
        data.append(create_normal_human())
        data.append(create_good_bot())
        data.append(create_bad_bot())
    
    # Shuffle the data
    random.shuffle(data)
    
    # Save to file
    try:
        with open(OUTPUT_FILE, 'w') as f:
            json.dump(data, f, indent=2)
        
        print(f'✅ Success! Data saved to {OUTPUT_FILE}')
        print(f'\nGenerated {samples_per_class} samples for each class:')
        print(f'  - NORMAL (Label {LABELS["NORMAL"]}) - 20% are "tech-savvy"')
        print(f'  - GOOD_BOT (Label {LABELS["GOOD_BOT"]})')
        print(f'  - BAD_BOT (Label {LABELS["BAD_BOT"]}) - 15% are "stealthy"')
        print(f'\nTotal samples: {len(data)}')
        
    except Exception as err:
        print(f"❌ Error writing file: {err}")


if __name__ == '__main__':
    generate_data()
