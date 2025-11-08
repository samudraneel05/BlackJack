"""
Feature Extractor for API Input
Converts incoming API data to 9-feature format expected by models
"""

import numpy as np
from datetime import datetime


class FeatureExtractor:
    """Extracts 9 features from raw trade data"""
    
    def extract_features_from_api_data(self, trade_data, user_trades=None):
        """
        Convert API input format to 9-feature format
        
        API Input:
            trade_data: {reactionTime, amount, timestamp, ...}
            user_trades: [{amount, timestamp}, ...]
        
        Model Expected Output:
            {reactionTime, tradeFrequency, precision, tradeSizeVariation,
             cancelRate, orderBookDepth, sessionLength, apiUsage, profitPerTrade}
        """
        if user_trades is None:
            user_trades = []
        
        features = {}
        
        # Feature 1: Reaction Time (ms) - direct from API
        features['reactionTime'] = trade_data.get('reactionTime', 1000)
        
        # Feature 2: Trade Frequency (trades per minute)
        features['tradeFrequency'] = self._calculate_trade_frequency(user_trades)
        
        # Feature 3: Precision (0-100 scale) - based on decimal places
        features['precision'] = self._calculate_precision(trade_data, user_trades)
        
        # Feature 4: Trade Size Variation (%)
        features['tradeSizeVariation'] = self._calculate_trade_size_variation(user_trades)
        
        # Feature 5: Cancel Rate (%) - estimated from trading pattern
        features['cancelRate'] = self._estimate_cancel_rate(user_trades)
        
        # Feature 6: Order Book Depth - estimated from trade pattern
        features['orderBookDepth'] = self._estimate_order_book_depth(user_trades)
        
        # Feature 7: Session Length (minutes)
        features['sessionLength'] = self._calculate_session_length(user_trades)
        
        # Feature 8: API Usage (0 or 1) - assume 1 if reaction time < 5000ms
        features['apiUsage'] = 1 if features['reactionTime'] < 5000 else 0
        
        # Feature 9: Profit Per Trade (estimated)
        features['profitPerTrade'] = self._estimate_profit_per_trade(user_trades)
        
        return features
    
    def _calculate_trade_frequency(self, user_trades):
        """Calculate trades per minute"""
        if len(user_trades) < 2:
            return 0.1
        
        time_span = user_trades[-1]['timestamp'] - user_trades[0]['timestamp']
        if time_span <= 0:
            return 0.1
        
        # Trades per minute
        trades_per_minute = (len(user_trades) / time_span) * 60
        return max(0.01, min(trades_per_minute, 3000))  # Cap at 3000/min
    
    def _calculate_precision(self, trade_data, user_trades):
        """Calculate precision score (0-100) based on decimal places"""
        amounts = [trade_data.get('amount', 0)]
        amounts.extend([t.get('amount', 0) for t in user_trades])
        
        decimal_counts = []
        for amount in amounts:
            if amount > 0:
                amount_str = f"{amount:.10f}".rstrip('0')
                if '.' in amount_str:
                    decimals = len(amount_str.split('.')[1])
                    decimal_counts.append(decimals)
        
        if not decimal_counts:
            return 10
        
        avg_decimals = np.mean(decimal_counts)
        # Map decimals to 0-100 scale (0 decimals = 0, 8+ decimals = 95)
        precision_score = min(95, avg_decimals * 12)
        return precision_score
    
    def _calculate_trade_size_variation(self, user_trades):
        """Calculate coefficient of variation in trade sizes (%)"""
        if len(user_trades) < 2:
            return 50
        
        amounts = [t.get('amount', 0) for t in user_trades]
        amounts = [a for a in amounts if a > 0]
        
        if not amounts:
            return 50
        
        mean_amount = np.mean(amounts)
        if mean_amount == 0:
            return 50
        
        std_amount = np.std(amounts)
        cv = (std_amount / mean_amount) * 100
        return min(90, max(1, cv))
    
    def _estimate_cancel_rate(self, user_trades):
        """Estimate cancel rate from trading pattern"""
        if len(user_trades) < 10:
            return 10
        
        # High frequency = likely higher cancel rate
        time_span = user_trades[-1]['timestamp'] - user_trades[0]['timestamp']
        if time_span > 0:
            freq = len(user_trades) / (time_span / 60)  # trades per minute
            if freq > 10:
                return 60 + min(30, freq)  # High frequency bots
            elif freq > 1:
                return 20 + freq * 2  # Medium frequency
        
        return 10  # Low frequency
    
    def _estimate_order_book_depth(self, user_trades):
        """Estimate order book depth based on trading pattern"""
        if len(user_trades) < 5:
            return 5
        
        # More trades = deeper order book scanning
        return min(50, len(user_trades) / 2)
    
    def _calculate_session_length(self, user_trades):
        """Calculate session length in minutes"""
        if len(user_trades) < 2:
            return 30
        
        time_span = user_trades[-1]['timestamp'] - user_trades[0]['timestamp']
        session_minutes = time_span / 60
        return min(1440, max(1, session_minutes))  # Cap at 24 hours
    
    def _estimate_profit_per_trade(self, user_trades):
        """Estimate average profit per trade"""
        if len(user_trades) < 2:
            return 10
        
        # Estimate based on trade frequency and amounts
        amounts = [t.get('amount', 0) for t in user_trades]
        if not amounts:
            return 10
        
        avg_amount = np.mean(amounts)
        # Assume 1-3% profit per trade for market makers
        estimated_profit = avg_amount * 0.02
        return min(100, max(-50, estimated_profit))


# Singleton instance
feature_extractor = FeatureExtractor()
