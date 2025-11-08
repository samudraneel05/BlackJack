package com.blackjack.botdetection.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * Response DTO from ML Bot Detection API
 * Maps from Flask API response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MLPredictionResponse {
    
    /**
     * Final prediction: HUMAN, GOOD_BOT, or BAD_BOT
     */
    private String prediction;
    
    /**
     * Confidence score (0.0 - 1.0)
     */
    private Double confidence;
    
    /**
     * Probability distribution
     */
    private Map<String, Double> probabilities;
    
    /**
     * Is this a bot?
     */
    private Boolean isBot;
    
    /**
     * Bot score (0-100)
     */
    private Double botScore;
    
    /**
     * Method used: META_MODEL, RF_FALLBACK, HYBRID_FALLBACK
     */
    private String method;
    
    /**
     * Individual model results (for debugging)
     */
    private Map<String, Object> models;
    
    /**
     * Meta-model details
     */
    private Map<String, Object> metaModel;
    
    /**
     * Wallet address
     */
    private String user;
}
