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
        self.GOOD_BOT_MIN_SCORE = 50  # Lowered threshold for GOOD_BOT detection
        self.GOOD_BOT_MAX_SCORE = 75  # Upper bound - above this is likely BAD_BOT
        self.BAD_BOT_MIN_SCORE = 80
        
        logger.info('📏 Rule-Based Detector initialized')
    
    def calculate_bot_score(self, trade_data, user_trades=None):
        """
        Calculate bot scores using rule-based heuristics
        Now returns BOTH bad_bot_score and good_bot_score for better classification
        
        Args:
            trade_data (dict): Trade features (reactionTime, precision, etc.)
            user_trades (list): User's trade history (not used with synthetic data)
            
        Returns:
            dict: Contains bad_bot_score, good_bot_score, signals, and category
        """
        if user_trades is None:
            user_trades = []
        
        # Calculate separate scores for BAD_BOT and GOOD_BOT patterns
        bad_bot_result = self._calculate_bad_bot_score(trade_data)
        good_bot_result = self._calculate_good_bot_score(trade_data)
        
        # Determine final category based on both scores
        category = self._determine_category(bad_bot_result['score'], good_bot_result['score'])
        
        # Log the dominant score
        if bad_bot_result['score'] >= good_bot_result['score']:
            logger.info(f'📏 Rule-Based Score: BAD_BOT={bad_bot_result["score"]:.1f}/100, GOOD_BOT={good_bot_result["score"]:.1f}/100')
            if bad_bot_result['signals']:
                logger.info(f'   BAD_BOT Signals: {", ".join(bad_bot_result["signals"])}')
        else:
            logger.info(f'📏 Rule-Based Score: GOOD_BOT={good_bot_result["score"]:.1f}/100, BAD_BOT={bad_bot_result["score"]:.1f}/100')
            if good_bot_result['signals']:
                logger.info(f'   GOOD_BOT Signals: {", ".join(good_bot_result["signals"])}')
        
        return {
            'score': bad_bot_result['score'],  # Legacy: keep for backward compatibility
            'bad_bot_score': bad_bot_result['score'],
            'good_bot_score': good_bot_result['score'],
            'signals': bad_bot_result['signals'],  # Legacy
            'bad_bot_signals': bad_bot_result['signals'],
            'good_bot_signals': good_bot_result['signals'],
            'category': category
        }
    
    def _calculate_bad_bot_score(self, trade_data):
        """
        Calculate BAD_BOT score (malicious/spam bots)
        
        Args:
            trade_data (dict): Trade features
            
        Returns:
            dict: score and signals for BAD_BOT behavior
        """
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
        
        return {
            'score': score,
            'signals': signals
        }
    
    def _calculate_good_bot_score(self, trade_data):
        """
        Calculate GOOD_BOT score (market makers, HFT professionals, algo traders)
        These are fast, precise, but legitimate traders
        
        Key characteristics:
        - Fast but not superhuman (50-300ms)
        - Strategic frequency (0.5-10 trades/min)
        - Good precision (40-90%)
        - Moderate variation (10-40%)
        - Reasonable cancel rate (5-50%)
        - Active but not 24/7 (30-720 min sessions)
        
        Args:
            trade_data (dict): Trade features
            
        Returns:
            dict: score and signals for GOOD_BOT behavior
        """
        score = 0
        signals = []
        
        reaction_time = trade_data.get('reactionTime', 1000)
        trade_frequency = trade_data.get('tradeFrequency', 0)
        precision = trade_data.get('precision', 0)
        trade_size_variation = trade_data.get('tradeSizeVariation', 0)
        cancel_rate = trade_data.get('cancelRate', 0)
        session_length = trade_data.get('sessionLength', 0)
        
        # Check 1: Professional speed (50-300ms) = 0-25 points
        if 50 <= reaction_time <= 300:
            score += 25
            signals.append(f'Professional speed ({reaction_time:.0f}ms)')
        elif 300 < reaction_time <= 500:
            score += 15
            signals.append(f'Good speed ({reaction_time:.0f}ms)')
        elif reaction_time < 50:
            # Too fast - likely BAD_BOT, penalize GOOD_BOT score
            score -= 10
        
        # Check 2: Strategic frequency (0.5-10 trades/min) = 0-20 points
        if 0.5 <= trade_frequency <= 10:
            score += 20
            signals.append(f'Strategic frequency ({trade_frequency:.1f}/min)')
        elif 10 < trade_frequency <= 20:
            score += 10
            signals.append(f'Active frequency ({trade_frequency:.1f}/min)')
        elif trade_frequency > 20:
            # Spam-like frequency, penalize
            score -= 10
        
        # Check 3: Good precision (40-90%) = 0-20 points
        if 40 <= precision <= 90:
            score += 20
            signals.append(f'Professional precision ({precision:.1f}%)')
        elif precision > 90:
            # Too perfect - likely BAD_BOT
            score -= 5
        
        # Check 4: Moderate variation (10-40%) = 0-15 points
        if 10 <= trade_size_variation <= 40:
            score += 15
            signals.append(f'Consistent sizing ({trade_size_variation:.1f}%)')
        elif trade_size_variation < 10:
            # Too consistent - robotic
            score -= 5
        
        # Check 5: Reasonable cancel rate (5-50%) = 0-10 points
        if 5 <= cancel_rate <= 50:
            score += 10
            signals.append(f'Normal cancel rate ({cancel_rate:.1f}%)')
        elif cancel_rate > 70:
            # Manipulative canceling
            score -= 10
        
        # Check 6: Active sessions but not 24/7 (30-720 min) = 0-10 points
        if 30 <= session_length <= 720:
            score += 10
            signals.append(f'Professional session ({session_length/60:.1f}h)')
        elif session_length > 720:
            # 24/7 operation - suspicious
            score -= 5
        
        # Ensure score is non-negative
        score = max(0, score)
        
        return {
            'score': score,
            'signals': signals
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
    
    def _determine_category(self, bad_bot_score, good_bot_score):
        """
        Determine bot category based on both BAD_BOT and GOOD_BOT scores
        
        Priority logic:
        1. If BAD_BOT score >= 80 -> BAD_BOT (malicious)
        2. Else if GOOD_BOT score >= 50 AND BAD_BOT score < 70 -> GOOD_BOT (professional)
        3. Else -> HUMAN (regular trader)
        
        Args:
            bad_bot_score (float): Score for malicious bot behavior
            good_bot_score (float): Score for professional bot behavior
            
        Returns:
            str: Category (HUMAN, GOOD_BOT, or BAD_BOT)
        """
        if bad_bot_score >= self.BAD_BOT_MIN_SCORE:
            return 'BAD_BOT'
        elif good_bot_score >= self.GOOD_BOT_MIN_SCORE and bad_bot_score < 70:
            return 'GOOD_BOT'
        else:
            return 'HUMAN'
