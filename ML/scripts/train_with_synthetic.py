"""
Training Script using Better Synthetic Data
Trains all models with realistic, overlapping personas
"""

import sys
import os
import json

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.supervised_bot_detector import SupervisedBotDetector
from services.ml_bot_detector import MLBotDetector
from services.meta_model import MetaModel
from services.rule_based_detector import RuleBasedDetector


def load_synthetic_data(file_path='training_data.json'):
    """Load synthetic training data from JSON file"""
    try:
        with open(file_path, 'r') as f:
            data = json.load(f)
        return data
    except FileNotFoundError:
        print(f'❌ Error: {file_path} not found!')
        print('   Run: python scripts/generate_synthetic_data.py')
        return None


def convert_to_training_format(synthetic_data):
    """Convert synthetic data to model training format"""
    training_data = []
    
    label_map = {
        0: 'HUMAN',
        1: 'GOOD_BOT',
        2: 'BAD_BOT'
    }
    
    for sample in synthetic_data:
        training_data.append({
            'features': sample['features'],
            'label': label_map[sample['label']]
        })
    
    return training_data


def main():
    print('\n' + '=' * 80)
    print('🎯 TRAINING WITH REALISTIC SYNTHETIC DATA')
    print('=' * 80)
    print('\n📚 Using 3000 samples with hybrid personas:')
    print('   • 20% of humans are "tech-savvy" (look like GOOD_BOTs)')
    print('   • 15% of bad bots are "stealthy" (look like humans)')
    print('   • GOOD_BOTs overlap with both classes\n')
    
    # Step 1: Load synthetic data
    print('📦 Loading synthetic data...')
    synthetic_data = load_synthetic_data()
    
    if synthetic_data is None:
        print('\n💡 Generate data first:')
        print('   python scripts/generate_synthetic_data.py')
        sys.exit(1)
    
    print(f'✅ Loaded {len(synthetic_data)} samples\n')
    
    # Step 2: Convert to training format
    training_data = convert_to_training_format(synthetic_data)
    
    # Count samples per class
    class_counts = {'HUMAN': 0, 'GOOD_BOT': 0, 'BAD_BOT': 0}
    for sample in training_data:
        class_counts[sample['label']] += 1
    
    print('📊 Class Distribution:')
    for label, count in class_counts.items():
        print(f'   {label}: {count} samples ({count/len(training_data)*100:.1f}%)')
    
    # Step 3: Train Supervised Model
    print('\n' + '=' * 80)
    print('STEP 1: Training Supervised Model (Random Forest)')
    print('=' * 80)
    
    supervised_detector = SupervisedBotDetector()
    
    # Extract features for supervised learning
    supervised_training = []
    for sample in training_data:
        supervised_training.append({
            'data': sample['features'],
            'history': [],
            'label': sample['label']
        })
    
    success = supervised_detector.train(supervised_training)
    
    if not success:
        print('❌ Supervised training failed!')
        sys.exit(1)
    
    # Step 4: Train Isolation Forest
    print('\n' + '=' * 80)
    print('STEP 2: Training Isolation Forest (Anomaly Detection)')
    print('=' * 80)
    
    ml_detector = MLBotDetector()
    
    # Isolation forest doesn't need labels
    historical_trades = []
    for sample in training_data:
        historical_trades.append({
            'data': sample['features'],
            'history': []
        })
    
    success = ml_detector.train(historical_trades)
    
    if not success:
        print('❌ Isolation Forest training failed!')
        sys.exit(1)
    
    # Step 5: Train Meta-Model
    print('\n' + '=' * 80)
    print('STEP 3: Training Meta-Model (Random Forest Stacking)')
    print('=' * 80)
    print('📊 Generating meta-training data from all 3 models...')
    
    meta_model = MetaModel()
    rule_detector = RuleBasedDetector()
    
    meta_training_data = []
    
    for i, sample in enumerate(training_data):
        # Get predictions from all 3 base models
        supervised_result = supervised_detector.predict(sample['features'], [])
        isolation_result = ml_detector.predict(sample['features'], [])
        rule_result = rule_detector.calculate_bot_score(sample['features'], [])
        
        meta_training_data.append({
            'supervised_result': supervised_result,
            'isolation_result': isolation_result,
            'rule_score': rule_result['score'],
            'true_label': sample['label']
        })
        
        if (i + 1) % 500 == 0:
            print(f'   Processed {i + 1}/{len(training_data)} samples...')
    
    print(f'\n✅ Generated {len(meta_training_data)} meta-training samples\n')
    
    success = meta_model.train(meta_training_data)
    
    if not success:
        print('❌ Meta-model training failed!')
        sys.exit(1)
    
    # Summary
    print('\n' + '=' * 80)
    print('✅ TRAINING COMPLETE - FULL STACK ML SYSTEM READY!')
    print('=' * 80)
    print('\n🎉 All models trained with realistic synthetic data!')
    print('\n🏗️  Active Components:')
    print('   ✅ Random Forest (Supervised) - 3000 samples')
    print('   ✅ Isolation Forest (Anomaly Detection) - 3000 samples')
    print('   ✅ Rule-Based Scoring')
    print('   ✅ Meta-Model RF (Learned Stacking) - 3000 meta-samples')
    print('\n📈 Expected Performance:')
    print('   • Better handling of edge cases')
    print('   • Can distinguish tech-savvy humans from bots')
    print('   • Can detect stealthy bots')
    print('   • More robust to overlapping classes')
    print('\n📁 Models saved to:')
    print('   • models/supervised_bot_detector.pkl')
    print('   • models/ml_bot_detector.pkl')
    print('   • models/meta_model_rf.pkl')
    print('\n🚀 Next steps:')
    print('   1. Start the API: python api/app.py')
    print('   2. Test from Spring Boot: POST http://localhost:5000/api/detect')
    print('=' * 80 + '\n')


if __name__ == '__main__':
    main()
