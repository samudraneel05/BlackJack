package com.blackjack.botdetection.controller;

import com.blackjack.botdetection.service.MLBotDetectionService;
import com.blackjack.botdetection.service.Web3Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Unified System Health Controller
 * Combines app health, ML service health, and blockchain status
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@Slf4j
@RequiredArgsConstructor
public class SystemHealthController {

    private final Web3Service web3Service;
    private final MLBotDetectionService mlBotDetectionService;

    /**
     * GET /api/health
     * Overall system health check (app + ML + blockchain)
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Basic app health
            response.put("status", "UP");
            response.put("timestamp", Instant.now());
            response.put("service", "BlackJack Bot Detection");
            response.put("version", "1.0.0");
            
            // Blockchain status
            boolean blockchainConnected = web3Service.isConnected();
            response.put("blockchain", Map.of(
                "connected", blockchainConnected,
                "status", blockchainConnected ? "CONNECTED" : "DISCONNECTED"
            ));
            
            // ML service status
            boolean mlAvailable = mlBotDetectionService.isMLServiceAvailable();
            response.put("ml", Map.of(
                "available", mlAvailable,
                "status", mlAvailable ? "AVAILABLE" : "UNAVAILABLE"
            ));
            
            // Overall health (UP if at least app is running)
            boolean overallHealthy = true; // App is always UP if we respond
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error checking system health", e);
            response.put("status", "DEGRADED");
            response.put("error", e.getMessage());
            response.put("timestamp", Instant.now());
            return ResponseEntity.status(503).body(response);
        }
    }

    /**
     * GET /api/status
     * Detailed system status (legacy endpoint - redirects to /health)
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> systemStatus() {
        return healthCheck();
    }

    /**
     * GET /api/health/ml
     * ML-specific health check
     */
    @GetMapping("/health/ml")
    public ResponseEntity<Map<String, Object>> mlHealth() {
        log.debug("Checking ML service health");

        Map<String, Object> status = mlBotDetectionService.getMLServiceStatus();
        boolean isAvailable = mlBotDetectionService.isMLServiceAvailable();
        
        status.put("timestamp", System.currentTimeMillis());
        status.put("message", isAvailable ? "ML service is healthy" : "ML service unavailable");
        
        if (isAvailable) {
            return ResponseEntity.ok(status);
        } else {
            return ResponseEntity.status(503).body(status);
        }
    }

    /**
     * GET /api/health/ml/status
     * Detailed ML service status with model information
     */
    @GetMapping("/health/ml/status")
    public ResponseEntity<Map<String, Object>> mlDetailedStatus() {
        Map<String, Object> response = new HashMap<>();
        
        Map<String, Object> serviceStatus = mlBotDetectionService.getMLServiceStatus();
        response.putAll(serviceStatus);
        
        response.put("endpoint", "http://localhost:5001");
        response.put("architecture", "3 Base Models + Meta-Model (Stacking Ensemble)");
        response.put("models", Map.of(
            "supervised", "Random Forest (Supervised Learning)",
            "isolationForest", "Isolation Forest (Anomaly Detection)",
            "ruleBased", "Rule-Based Scoring System",
            "metaModel", "Random Forest Meta-Learner"
        ));
        
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/health/blockchain
     * Blockchain-specific health check
     */
    @GetMapping("/health/blockchain")
    public ResponseEntity<Map<String, Object>> blockchainHealth() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean connected = web3Service.isConnected();
            
            response.put("connected", connected);
            response.put("status", connected ? "CONNECTED" : "DISCONNECTED");
            response.put("timestamp", Instant.now());
            
            if (connected) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(503).body(response);
            }
            
        } catch (Exception e) {
            log.error("Error checking blockchain health", e);
            response.put("connected", false);
            response.put("status", "ERROR");
            response.put("error", e.getMessage());
            response.put("timestamp", Instant.now());
            return ResponseEntity.status(503).body(response);
        }
    }
}
