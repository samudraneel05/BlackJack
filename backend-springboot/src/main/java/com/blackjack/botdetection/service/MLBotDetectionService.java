package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.MLPredictionRequest;
import com.blackjack.botdetection.dto.MLPredictionResponse;
import com.blackjack.botdetection.dto.MLPredictionResult;
import com.blackjack.botdetection.model.DetectedBot.BotCategory;
import com.blackjack.botdetection.model.Trade;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.ResourceAccessException;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service for ML-based bot detection
 * Integrates with Python Flask API (ensemble models)
 */
@Service
@Slf4j
public class MLBotDetectionService {

    private final RestTemplate restTemplate;
    
    @Value("${ml-service.enabled:true}")
    private boolean mlEnabled;
    
    @Value("${ml-service.url:http://localhost:5000}")
    private String mlServiceUrl;
    
    @Value("${ml-service.timeout-ms:5000}")
    private int timeoutMs;
    
    @Value("${ml-service.fallback-to-rules:true}")
    private boolean fallbackToRules;
    
    // Circuit breaker state
    private int consecutiveFailures = 0;
    private static final int MAX_FAILURES = 3;
    private long lastFailureTime = 0;
    private static final long CIRCUIT_RESET_MS = 60000; // 1 minute
    
    public MLBotDetectionService() {
        this.restTemplate = new RestTemplate();
        // Set timeout
        this.restTemplate.getInterceptors().add((request, body, execution) -> {
            request.getHeaders().setContentType(MediaType.APPLICATION_JSON);
            return execution.execute(request, body);
        });
    }

    /**
     * Check if ML service is available
     */
    public boolean isMLServiceAvailable() {
        if (!mlEnabled) {
            log.debug("ML service is disabled in configuration");
            return false;
        }
        
        // Circuit breaker: if too many failures, wait before retry
        if (consecutiveFailures >= MAX_FAILURES) {
            long timeSinceFailure = System.currentTimeMillis() - lastFailureTime;
            if (timeSinceFailure < CIRCUIT_RESET_MS) {
                log.debug("Circuit breaker open - waiting before retry");
                return false;
            } else {
                log.info("Circuit breaker reset - retrying ML service");
                consecutiveFailures = 0;
            }
        }
        
        try {
            String healthUrl = mlServiceUrl + "/health";
            ResponseEntity<Map> response = restTemplate.getForEntity(healthUrl, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK) {
                Map<String, Object> body = response.getBody();
                if (body != null && "healthy".equals(body.get("status"))) {
                    consecutiveFailures = 0;
                    log.debug("ML service is healthy");
                    return true;
                }
            }
        } catch (Exception e) {
            log.debug("ML service health check failed: {}", e.getMessage());
            recordFailure();
        }
        
        return false;
    }

    /**
     * Predict bot behavior using ML ensemble
     */
    public MLPredictionResult predictWithML(String walletAddress, List<Trade> trades) {
        if (!isMLServiceAvailable()) {
            log.debug("ML service unavailable for {}", walletAddress);
            return MLPredictionResult.builder()
                .mlEnabled(false)
                .error("ML service unavailable")
                .build();
        }

        try {
            // Convert trades to ML API format
            MLPredictionRequest request = convertToMLRequest(walletAddress, trades);
            
            // Call ML API
            String detectUrl = mlServiceUrl + "/api/detect";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<MLPredictionRequest> entity = new HttpEntity<>(request, headers);
            
            log.info("Calling ML API for wallet: {}", walletAddress);
            ResponseEntity<MLPredictionResponse> response = restTemplate.postForEntity(
                detectUrl, 
                entity, 
                MLPredictionResponse.class
            );
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                MLPredictionResponse mlResponse = response.getBody();
                consecutiveFailures = 0;  // Success! Reset failure counter
                
                log.info("ML Prediction for {}: {} (confidence: {:.2f}, method: {})",
                    walletAddress, 
                    mlResponse.getPrediction(), 
                    mlResponse.getConfidence() * 100,
                    mlResponse.getMethod()
                );
                
                return convertToResult(mlResponse);
            } else {
                log.warn("ML API returned non-OK status: {}", response.getStatusCode());
                recordFailure();
                return buildErrorResult("ML API error");
            }
            
        } catch (ResourceAccessException e) {
            log.error("ML service timeout or connection error: {}", e.getMessage());
            recordFailure();
            return buildErrorResult("ML service timeout");
        } catch (Exception e) {
            log.error("Error calling ML service for {}: {}", walletAddress, e.getMessage(), e);
            recordFailure();
            return buildErrorResult("ML prediction failed: " + e.getMessage());
        }
    }

    /**
     * Convert Trade list to ML API request format
     */
    private MLPredictionRequest convertToMLRequest(String walletAddress, List<Trade> trades) {
        if (trades.isEmpty()) {
            // No trades - return minimal request
            return MLPredictionRequest.builder()
                .tradeData(MLPredictionRequest.TradeData.builder()
                    .user(walletAddress)
                    .amount(0.0)
                    .reactionTime(5000.0)  // Default: 5 seconds
                    .timestamp(System.currentTimeMillis() / 1000)
                    .build())
                .userTrades(new ArrayList<>())
                .build();
        }

        // Sort trades by timestamp (newest first)
        List<Trade> sortedTrades = trades.stream()
            .sorted((t1, t2) -> t2.getTimestamp().compareTo(t1.getTimestamp()))
            .collect(Collectors.toList());
        
        Trade latestTrade = sortedTrades.get(0);
        
        // Calculate reaction time (time between latest trade and previous trade)
        double reactionTimeMs = 5000.0;  // Default
        if (sortedTrades.size() > 1) {
            Trade previousTrade = sortedTrades.get(1);
            Duration duration = Duration.between(previousTrade.getTimestamp(), latestTrade.getTimestamp());
            reactionTimeMs = Math.max(100, duration.toMillis());  // Minimum 100ms
        }
        
        // Build trade data (latest trade)
        MLPredictionRequest.TradeData tradeData = MLPredictionRequest.TradeData.builder()
            .user(walletAddress)
            .amount(latestTrade.getAmount().doubleValue())
            .reactionTime(reactionTimeMs)
            .timestamp(latestTrade.getTimestamp().atZone(ZoneId.systemDefault()).toEpochSecond())
            .build();
        
        // Build user trade history (all trades)
        List<MLPredictionRequest.TradeHistory> userTrades = sortedTrades.stream()
            .map(trade -> MLPredictionRequest.TradeHistory.builder()
                .user(walletAddress)
                .amount(trade.getAmount().doubleValue())
                .timestamp(trade.getTimestamp().atZone(ZoneId.systemDefault()).toEpochSecond())
                .build())
            .collect(Collectors.toList());
        
        return MLPredictionRequest.builder()
            .tradeData(tradeData)
            .userTrades(userTrades)
            .build();
    }

    /**
     * Convert ML API response to internal result format
     */
    private MLPredictionResult convertToResult(MLPredictionResponse response) {
        BotCategory category = MLPredictionResult.parsePrediction(response.getPrediction());
        
        // Convert bot score (0-100 scale)
        int botScore = (int) Math.round(response.getBotScore() != null ? response.getBotScore() : 0.0);
        
        return MLPredictionResult.builder()
            .category(category)
            .confidence(response.getConfidence())
            .botScore(botScore)
            .probabilities(response.getProbabilities())
            .method(response.getMethod())
            .mlEnabled(true)
            .build();
    }

    /**
     * Build error result when ML fails
     */
    private MLPredictionResult buildErrorResult(String error) {
        return MLPredictionResult.builder()
            .mlEnabled(false)
            .error(error)
            .build();
    }

    /**
     * Record a failure for circuit breaker
     */
    private void recordFailure() {
        consecutiveFailures++;
        lastFailureTime = System.currentTimeMillis();
        
        if (consecutiveFailures >= MAX_FAILURES) {
            log.warn("ML service circuit breaker opened after {} failures", MAX_FAILURES);
        }
    }

    /**
     * Get ML service status
     */
    public Map<String, Object> getMLServiceStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("enabled", mlEnabled);
        status.put("url", mlServiceUrl);
        status.put("available", isMLServiceAvailable());
        status.put("consecutiveFailures", consecutiveFailures);
        status.put("circuitBreakerOpen", consecutiveFailures >= MAX_FAILURES);
        return status;
    }
}
