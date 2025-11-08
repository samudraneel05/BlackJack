package com.blackjack.botdetection.controller;

import com.blackjack.botdetection.service.BotDetectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Controller for batch scanning operations
 */
@RestController
@RequestMapping("/api/scan")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Slf4j
public class ScanController {

    private final BotDetectionService botDetectionService;
    
    // Scan state tracking
    private volatile boolean scanRunning = false;
    private volatile int scannedCount = 0;
    private volatile int totalToScan = 0;
    private volatile Instant scanStartTime;

    /**
     * POST /api/scan/start
     * Start a batch scan of wallets
     */
    @PostMapping("/start")
    public ResponseEntity<Map<String, Object>> startScan(@RequestBody Map<String, Integer> request) {
        log.info("Starting batch scan");

        if (scanRunning) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "error", "Scan already in progress"
            ));
        }

        int userCount = request.getOrDefault("userCount", 100);
        
        scanRunning = true;
        scannedCount = 0;
        totalToScan = userCount;
        scanStartTime = Instant.now();

        // Start async scan (would be implemented with @Async method)
        // For now, just set the state
        log.info("Scan started for {} users", userCount);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Scan started");
        response.put("totalUsers", userCount);
        response.put("startTime", scanStartTime);

        return ResponseEntity.ok(response);
    }

    /**
     * POST /api/scan/stop
     * Stop the current scan
     */
    @PostMapping("/stop")
    public ResponseEntity<Map<String, Object>> stopScan() {
        log.info("Stopping batch scan");

        scanRunning = false;

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Scan stopped");
        response.put("scannedCount", scannedCount);

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/scan/status
     * Get current scan status
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getScanStatus() {
        Map<String, Object> response = new HashMap<>();
        
        response.put("isRunning", scanRunning);
        response.put("scannedCount", scannedCount);
        response.put("totalToScan", totalToScan);
        response.put("progress", totalToScan > 0 ? (scannedCount * 100.0 / totalToScan) : 0);
        
        if (scanStartTime != null) {
            response.put("startTime", scanStartTime);
            response.put("elapsedSeconds", java.time.Duration.between(scanStartTime, Instant.now()).getSeconds());
        }

        // Get latest detected bots
        response.put("recentBots", botDetectionService.getAllDetectedWallets(10));

        return ResponseEntity.ok(response);
    }
}
