package com.blackjack.botdetection.controller;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.blackjack.botdetection.service.MLBotDetectionService;
import com.blackjack.botdetection.service.Web3Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Controller for health checks and system status
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@Slf4j
@RequiredArgsConstructor
public class HealthController {

    private final Web3Service web3Service;
    private final MLBotDetectionService mlBotDetectionService;

    /**
     * GET /api/health
     * Basic health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("timestamp", Instant.now());
        response.put("service", "BlackJack Bot Detection");
        response.put("version", "1.0.0");
        response.put("mlApiAvailable", mlBotDetectionService.isMLApiAvailable());
        response.put("blockchainAvailable", web3Service.isBlockchainEnabled());

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/status
     * Detailed system status including blockchain and ML API connection
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> systemStatus() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean blockchainConnected = web3Service.isConnected();
            boolean mlApiAvailable = mlBotDetectionService.isMLApiAvailable();
            
            response.put("status", "UP");
            response.put("blockchain", Map.of(
                "connected", blockchainConnected,
                "status", blockchainConnected ? "CONNECTED" : "DISCONNECTED",
                "enabled", web3Service.isBlockchainEnabled()
            ));
            response.put("mlApi", Map.of(
                "available", mlApiAvailable,
                "status", mlApiAvailable ? "AVAILABLE" : "UNAVAILABLE"
            ));
            response.put("timestamp", Instant.now());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error checking system status", e);
            response.put("status", "DEGRADED");
            response.put("error", e.getMessage());
            response.put("timestamp", Instant.now());
            
            return ResponseEntity.status(503).body(response);
        }
    }
}
