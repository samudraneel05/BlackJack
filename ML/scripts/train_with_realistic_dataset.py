"""
Train using realistic trade-volume synthetic dataset
This script loads training_data_realistic.json and retrains supervised, isolation and meta models
"""

import sys
import os
import json

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.supervised_bot_detector import SupervisedBotDetector
from services.ml_bot_detector import MLBotDetector
from services.meta_model import MetaModel
from services.rule_based_detector import RuleBasedDetector


def load_dataset(path='training_data_realistic.json'):
    try:
        with open(path, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print('Dataset not found. Run: python scripts/generate_realistic_dataset.py')
        return None


def convert(training):
    out = []
    label_map = {0: 'HUMAN', 1: 'GOOD_BOT', 2: 'BAD_BOT'}
    for s in training:
        out.append({'data': s['features'], 'history': s.get('history', []), 'label': label_map[s['label']]})
    return out


def main():
    print('\n' + '='*60)
    print('TRAIN WITH REALISTIC TRADE VOLUMES')
    print('='*60 + '\n')

    data = load_dataset()
    if data is None:
        return

    print(f'Loaded {len(data)} samples')

    training_data = convert(data)

    # Train supervised
    sup = SupervisedBotDetector()
    success = sup.train(training_data)
    if not success:
        print('Supervised training failed')
        return

    # Train isolation
    ml = MLBotDetector()
    hist = [{'data': s['features'], 'history': s.get('history', [])} for s in data]
    success = ml.train(hist)
    if not success:
        print('Isolation training failed')
        return

    # Meta training
    meta = MetaModel()
    rule = RuleBasedDetector()
    meta_training = []
    for s in training_data:
        sr = sup.predict(s['data'], s.get('history', []))
        ir = ml.predict(s['data'], s.get('history', []))
        rr = rule.calculate_bot_score(s['data'], s.get('history', []))
        meta_training.append({'supervised_result': sr, 'isolation_result': ir, 'rule_score': rr['score'], 'true_label': s['label']})

    success = meta.train(meta_training)
    if not success:
        print('Meta training failed')
        return

    print('\nTraining complete. Models saved in services/../models')

if __name__ == '__main__':
    main()
