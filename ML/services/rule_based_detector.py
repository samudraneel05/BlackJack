"""
Rule-Based Bot Detector
Traditional rule-based scoring system for bot detection
"""

import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class RuleBasedDetector:
    def __init__(self):
        """Initialize the Rule-Based Detector"""
        self.GOOD_BOT_MIN_SCORE = 60
        self.BAD_BOT_MIN_SCORE = 80
        
        logger.info('📏 Rule-Based Detector initialized')
    
    def calculate_bot_score(self, trade_data, user_trades=None):
        """
        Calculate bot score using rule-based heuristics
        Works with new synthetic data features
        
        Args:
            trade_data (dict): Trade features (reactionTime, precision, etc.)
            user_trades (list): User's trade history (not used with synthetic data)
            
        Returns:
            float: Bot score (0-100)
        """
        if user_trades is None:
            user_trades = []
        
        score = 0
        signals = []
        
        # Check 1: Reaction Time Analysis (0-30 points)
        reaction_time = trade_data.get('reactionTime', 1000)
        reaction_score = self._check_reaction_time(reaction_time)
        score += reaction_score['score']
        if reaction_score['signal']:
            signals.append(reaction_score['signal'])
        
        # Check 2: Precision Analysis (0-25 points)
        precision = trade_data.get('precision', 0)
        precision_score = self._check_precision_value(precision)
        score += precision_score['score']
        if precision_score['signal']:
            signals.append(precision_score['signal'])
        
        # Check 3: Trade Frequency (0-20 points)
        trade_frequency = trade_data.get('tradeFrequency', 0)
        frequency_score = self._check_trade_frequency(trade_frequency)
        score += frequency_score['score']
        if frequency_score['signal']:
            signals.append(frequency_score['signal'])
        
        # Check 4: Session Length / 24/7 Pattern (0-15 points)
        session_length = trade_data.get('sessionLength', 0)
        session_score = self._check_session_length(session_length)
        score += session_score['score']
        if session_score['signal']:
            signals.append(session_score['signal'])
        
        # Check 5: Cancel Rate (0-10 points)
        cancel_rate = trade_data.get('cancelRate', 0)
        cancel_score = self._check_cancel_rate(cancel_rate)
        score += cancel_score['score']
        if cancel_score['signal']:
            signals.append(cancel_score['signal'])
        
        logger.info(f'📏 Rule-Based Score: {score:.1f}/100')
        if signals:
            logger.info(f'   Signals: {", ".join(signals)}')
        
        return {
            'score': score,
            'signals': signals,
            'category': self._get_category(score)
        }
    
    def _check_reaction_time(self, reaction_time):
        """Check if reaction time is suspiciously fast"""
        if reaction_time < 50:  # < 50ms - superhuman
            return {'score': 30, 'signal': 'Ultra-fast reaction (<50ms)'}
        elif reaction_time < 100:  # < 100ms - very fast
            return {'score': 20, 'signal': 'Very fast reaction (<100ms)'}
        elif reaction_time < 300:  # < 300ms - fast
            return {'score': 10, 'signal': 'Fast reaction (<300ms)'}
        else:
            return {'score': 0, 'signal': None}
    
    def _check_precision_value(self, precision):
        """Check precision value (0-100 scale in synthetic data)"""
        if precision >= 90:  # Very high precision - likely bot
            return {'score': 25, 'signal': f'Very high precision ({precision:.1f})'}
        elif precision >= 70:  # High precision
            return {'score': 15, 'signal': f'High precision ({precision:.1f})'}
        elif precision >= 50:  # Medium precision
            return {'score': 5, 'signal': f'Medium precision ({precision:.1f})'}
        else:
            return {'score': 0, 'signal': None}
    
    def _check_trade_frequency(self, trade_frequency):
        """Check trade frequency (trades per minute in synthetic data)"""
        if trade_frequency >= 50:  # 50+ trades/min - spam bot
            return {'score': 20, 'signal': f'Extreme frequency ({trade_frequency:.1f}/min)'}
        elif trade_frequency >= 10:  # 10+ trades/min - HFT
            return {'score': 15, 'signal': f'Very high frequency ({trade_frequency:.1f}/min)'}
        elif trade_frequency >= 3:  # 3+ trades/min - active trader
            return {'score': 5, 'signal': f'High frequency ({trade_frequency:.1f}/min)'}
        else:
            return {'score': 0, 'signal': None}
    
    def _check_session_length(self, session_length):
        """Check session length in minutes"""
        if session_length >= 720:  # 12+ hours - likely bot
            return {'score': 15, 'signal': f'Very long session ({session_length/60:.1f} hrs)'}
        elif session_length >= 360:  # 6+ hours
            return {'score': 10, 'signal': f'Long session ({session_length/60:.1f} hrs)'}
        elif session_length >= 180:  # 3+ hours
            return {'score': 3, 'signal': f'Extended session ({session_length/60:.1f} hrs)'}
        else:
            return {'score': 0, 'signal': None}
    
    def _check_cancel_rate(self, cancel_rate):
        """Check order cancel rate (0-100%)"""
        if cancel_rate >= 70:  # Very high cancel rate - manipulative
            return {'score': 10, 'signal': f'Very high cancel rate ({cancel_rate:.1f}%)'}
        elif cancel_rate >= 40:  # High cancel rate
            return {'score': 5, 'signal': f'High cancel rate ({cancel_rate:.1f}%)'}
        else:
            return {'score': 0, 'signal': None}
    
    def _get_category(self, score):
        """Determine bot category based on score"""
        if score >= self.BAD_BOT_MIN_SCORE:
            return 'BAD_BOT'
        elif score >= self.GOOD_BOT_MIN_SCORE:
            return 'GOOD_BOT'
        else:
            return 'HUMAN'
