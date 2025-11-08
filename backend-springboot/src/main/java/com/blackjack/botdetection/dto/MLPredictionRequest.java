package com.blackjack.botdetection.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Request DTO for ML Bot Detection API
 * Maps to Flask API format: /api/detect
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MLPredictionRequest {
    
    /**
     * Current trade data
     */
    private TradeData tradeData;
    
    /**
     * Historical trades for this user
     */
    private List<TradeHistory> userTrades;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TradeData {
        private String user;
        private Double amount;
        private Double reactionTime;  // in milliseconds
        private Long timestamp;       // Unix timestamp
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TradeHistory {
        private String user;
        private Double amount;
        private Long timestamp;  // Unix timestamp
    }
}
