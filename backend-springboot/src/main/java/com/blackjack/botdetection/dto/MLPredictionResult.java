package com.blackjack.botdetection.dto;

import com.blackjack.botdetection.model.DetectedBot.BotCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * Internal result from ML prediction
 * Converts ML API response to internal format
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MLPredictionResult {
    
    /**
     * Bot category classification
     */
    private BotCategory category;
    
    /**
     * Confidence score (0.0 - 1.0)
     */
    private Double confidence;
    
    /**
     * Bot score (0-100) for compatibility with rule-based
     */
    private Integer botScore;
    
    /**
     * Probability distribution
     */
    private Map<String, Double> probabilities;
    
    /**
     * Method used by ML service
     */
    private String method;
    
    /**
     * Whether ML prediction was successful
     */
    private Boolean mlEnabled;
    
    /**
     * Error message if prediction failed
     */
    private String error;
    
    /**
     * Convert prediction string to BotCategory
     */
    public static BotCategory parsePrediction(String prediction) {
        if (prediction == null) return BotCategory.HUMAN;
        
        switch (prediction.toUpperCase()) {
            case "BAD_BOT":
                return BotCategory.BAD_BOT;
            case "GOOD_BOT":
                return BotCategory.GOOD_BOT;
            case "SUSPICIOUS":
                return BotCategory.SUSPICIOUS;
            case "HUMAN":
            default:
                return BotCategory.HUMAN;
        }
    }
}
