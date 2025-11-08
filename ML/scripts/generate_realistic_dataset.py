"""
Realistic Synthetic Data Generator for Bot Detection
Creates 6000 samples with realistic trade volume distribution:
- 60% low-volume wallets (1-5 trades)
- 30% medium-volume wallets (6-50 trades)
- 10% high-volume wallets (51-500 trades)

Labels: HUMAN, GOOD_BOT, BAD_BOT (balanced across classes)
"""

import json
import random
import math
import time

# Configuration
TOTAL_SAMPLES = 6000
OUTPUT_FILE = 'training_data_realistic.json'
LABELS = {'HUMAN': 0, 'GOOD_BOT': 1, 'BAD_BOT': 2}

now = int(time.time())


def gaussian_random(mean, std_dev):
    u = 0
    v = 0
    while u == 0:
        u = random.random()
    while v == 0:
        v = random.random()
    num = math.sqrt(-2.0 * math.log(u)) * math.cos(2.0 * math.pi * v)
    return num * std_dev + mean


def clamp(val, a, b):
    return max(a, min(b, val))


def generate_trade_history(trade_count, base_amount, fast=False):
    # Generate timestamps in seconds descending from now
    trades = []
    if trade_count <= 1:
        interval = 3600  # 1 hour default
    else:
        # Fast wallets have short intervals, slow wallets have longer
        if fast:
            interval = clamp(gaussian_random(30, 20), 1, 120)
        else:
            interval = clamp(gaussian_random(600, 400), 60, 3600)

    for i in range(trade_count):
        ts = now - i * int(interval)
        amt = round(max(0.01, gaussian_random(base_amount, base_amount * 0.2)), 6)
        trades.append({'user': None, 'amount': amt, 'timestamp': ts})
    trades.reverse()  # oldest first
    return trades


def create_sample(label):
    # Determine volume bucket
    r = random.random()
    if r < 0.60:
        # low-volume
        trade_count = random.randint(1, 5)
    elif r < 0.90:
        # medium-volume
        trade_count = random.randint(6, 50)
    else:
        # high-volume
        trade_count = random.randint(51, 500)

    # Base amounts differ by persona
    if label == 'HUMAN':
        base_amount = random.uniform(10, 200)
        fast = random.random() < 0.10  # 10% are fast tech-savvy humans
    elif label == 'GOOD_BOT':
        base_amount = random.uniform(100, 2000)
        fast = True
    else:  # BAD_BOT
        base_amount = random.uniform(1, 500)
        fast = random.random() < 0.6

    trades = generate_trade_history(trade_count, base_amount, fast=fast)

    # Construct top-level trade data using latest trade
    top_trade = trades[-1]
    trade_data = {
        'user': f'0x{random.randint(10**38, 10**39 - 1):x}'[:42],
        'amount': top_trade['amount'],
        'reactionTime': int(clamp(gaussian_random(200 if fast else 2000, 150 if fast else 900), 1, 5000)),
        'timestamp': now
    }

    # assign user to trades
    for t in trades:
        t['user'] = trade_data['user']

    return {'features': {k: v for k, v in top_trade.items()}, 'history': trades, 'tradeData': trade_data, 'label': LABELS[label]}


def main():
    data = []
    labels = ['HUMAN', 'GOOD_BOT', 'BAD_BOT']
    per_class = TOTAL_SAMPLES // 3

    print(f'Generating realistic synthetic dataset: {TOTAL_SAMPLES} samples')

    for label in labels:
        for i in range(per_class):
            sample = create_sample(label)
            data.append({'features': sample['tradeData'] if 'tradeData' in sample else sample['features'], 'label': sample['label'], 'history': sample['history']})
        print(f'  Generated {per_class} samples for {label}')

    # Shuffle
    random.shuffle(data)

    # Save
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(data, f, indent=2)

    print(f'Saved {len(data)} samples to {OUTPUT_FILE}')


if __name__ == '__main__':
    main()
