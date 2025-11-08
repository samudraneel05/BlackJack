package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.MLDetectionRequest;
import com.blackjack.botdetection.dto.MLDetectionResponse;
import com.blackjack.botdetection.model.Trade;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.time.ZoneOffset;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for calling Python ML API for bot detection
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class MLBotDetectionService {

    private final RestTemplate restTemplate;

    @Value("${ml.api.url:http://localhost:5000}")
    private String mlApiUrl;

    @Value("${ml.api.enabled:true}")
    private boolean mlApiEnabled;

    /**
     * Call ML API to detect if wallet is a bot
     */
    public MLDetectionResponse detectBot(String walletAddress, List<Trade> trades) {
        if (!mlApiEnabled) {
            log.warn("ML API is disabled, returning null");
            return null;
        }

        if (trades.isEmpty()) {
            log.warn("No trades found for wallet: {}", walletAddress);
            return null;
        }

        try {
            // Get latest trade
            Trade latestTrade = trades.get(0);

            // Calculate reaction time (using average time between trades as proxy)
            Long reactionTime = calculateReactionTime(trades);

            // Build trade data
            MLDetectionRequest.TradeData tradeData = MLDetectionRequest.TradeData.builder()
                .user(walletAddress)
                .amount(latestTrade.getAmount())
                .reactionTime(reactionTime)
                .timestamp(latestTrade.getTimestamp().toEpochSecond(ZoneOffset.UTC))
                .build();

            // Build user trade history (limit to last 50 trades for performance)
            List<MLDetectionRequest.UserTrade> userTrades = trades.stream()
                .limit(50)
                .map(trade -> MLDetectionRequest.UserTrade.builder()
                    .user(trade.getWalletAddress())
                    .amount(trade.getAmount())
                    .timestamp(trade.getTimestamp().toEpochSecond(ZoneOffset.UTC))
                    .build())
                .collect(Collectors.toList());

            // Build request
            MLDetectionRequest request = MLDetectionRequest.builder()
                .tradeData(tradeData)
                .userTrades(userTrades)
                .build();

            // Call ML API
            String url = mlApiUrl + "/api/detect";
            log.info("Calling ML API: {} for wallet: {}", url, walletAddress);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<MLDetectionRequest> entity = new HttpEntity<>(request, headers);

            ResponseEntity<MLDetectionResponse> response = restTemplate.postForEntity(
                url,
                entity,
                MLDetectionResponse.class
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                log.info("ML API response for {}: prediction={}, confidence={}, botScore={}",
                    walletAddress,
                    response.getBody().getPrediction(),
                    response.getBody().getConfidence(),
                    response.getBody().getBotScore());
                return response.getBody();
            } else {
                log.error("ML API returned non-success status: {}", response.getStatusCode());
                return null;
            }

        } catch (Exception e) {
            log.error("Error calling ML API for wallet: {}", walletAddress, e);
            return null;
        }
    }

    /**
     * Calculate average reaction time between trades
     */
    private Long calculateReactionTime(List<Trade> trades) {
        if (trades.size() < 2) {
            return 5000L; // Default 5 seconds
        }

        List<Long> intervals = new java.util.ArrayList<>();
        for (int i = 0; i < trades.size() - 1 && i < 10; i++) {
            Duration interval = Duration.between(
                trades.get(i + 1).getTimestamp(),
                trades.get(i).getTimestamp()
            );
            intervals.add(Math.abs(interval.toMillis()));
        }

        double average = intervals.stream()
            .mapToLong(Long::longValue)
            .average()
            .orElse(5000.0);
        
        return (long) average;
    }

    /**
     * Check if ML API is available
     */
    public boolean isMLApiAvailable() {
        if (!mlApiEnabled) {
            return false;
        }

        try {
            String url = mlApiUrl + "/health";
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            log.error("ML API health check failed", e);
            return false;
        }
    }
}
