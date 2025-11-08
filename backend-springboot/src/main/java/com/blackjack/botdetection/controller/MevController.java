package com.blackjack.botdetection.controller;

import com.blackjack.botdetection.model.MevAttack;
import com.blackjack.botdetection.model.MevBot;
import com.blackjack.botdetection.model.MevVictim;
import com.blackjack.botdetection.service.MevDefenseService;
import com.blackjack.botdetection.service.MevDetectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for MEV detection and defense endpoints
 */
@RestController
@RequestMapping("/api/mev")
@CrossOrigin(origins = "*")
@Slf4j
@RequiredArgsConstructor
public class MevController {

    private final MevDetectionService mevDetectionService;
    private final MevDefenseService mevDefenseService;

    /**
     * Get recent MEV attacks
     * GET /api/mev/attacks/recent?hours=24
     */
    @GetMapping("/attacks/recent")
    public ResponseEntity<Map<String, Object>> getRecentAttacks(
            @RequestParam(defaultValue = "24") int hours) {
        log.info("Fetching MEV attacks from last {} hours", hours);

        List<MevAttack> attacks = mevDetectionService.getRecentAttacks(hours);

        Map<String, Object> response = new HashMap<>();
        response.put("attacks", attacks);
        response.put("count", attacks.size());
        response.put("hours", hours);

        return ResponseEntity.ok(response);
    }

    /**
     * Get sandwich attacks only
     * GET /api/mev/attacks/sandwich
     */
    @GetMapping("/attacks/sandwich")
    public ResponseEntity<Map<String, Object>> getSandwichAttacks() {
        log.info("Fetching sandwich attacks");

        List<MevAttack> attacks = mevDetectionService.getRecentAttacks(168); // Last 7 days
        List<MevAttack> sandwichAttacks = attacks.stream()
            .filter(a -> a.getAttackType() == MevAttack.MevAttackType.SANDWICH)
            .toList();

        Map<String, Object> response = new HashMap<>();
        response.put("attacks", sandwichAttacks);
        response.put("count", sandwichAttacks.size());

        return ResponseEntity.ok(response);
    }

    /**
     * Get top MEV bots
     * GET /api/mev/bots/top?limit=20
     */
    @GetMapping("/bots/top")
    public ResponseEntity<Map<String, Object>> getTopMevBots(
            @RequestParam(defaultValue = "20") int limit) {
        log.info("Fetching top {} MEV bots", limit);

        List<MevBot> bots = mevDetectionService.getTopMevBots(limit);

        Map<String, Object> response = new HashMap<>();
        response.put("bots", bots);
        response.put("count", bots.size());

        return ResponseEntity.ok(response);
    }

    /**
     * Get victims of MEV attacks
     * GET /api/mev/victims?limit=20
     */
    @GetMapping("/victims")
    public ResponseEntity<Map<String, Object>> getVictims(
            @RequestParam(defaultValue = "20") int limit) {
        log.info("Fetching top {} MEV victims", limit);

        List<MevVictim> victims = mevDetectionService.getTopVictims(limit);

        Map<String, Object> response = new HashMap<>();
        response.put("victims", victims);
        response.put("count", victims.size());

        return ResponseEntity.ok(response);
    }

    /**
     * Get MEV statistics
     * GET /api/mev/stats
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getMevStats() {
        log.info("Fetching MEV statistics");

        Map<String, Object> stats = mevDetectionService.getMevStatistics();
        return ResponseEntity.ok(stats);
    }

    /**
     * Analyze MEV risk for a transaction
     * POST /api/mev/analyze/risk
     */
    @PostMapping("/analyze/risk")
    public ResponseEntity<Map<String, Object>> analyzeMevRisk(@RequestBody Map<String, Object> request) {
        String walletAddress = (String) request.get("walletAddress");
        String transactionValue = (String) request.get("transactionValue");
        String gasPrice = (String) request.get("gasPrice");
        String targetContract = (String) request.get("targetContract");

        log.info("Analyzing MEV risk for wallet: {}", walletAddress);

        BigDecimal txValue = transactionValue != null ? new BigDecimal(transactionValue) : BigDecimal.ZERO;
        BigDecimal gasPriceValue = gasPrice != null ? new BigDecimal(gasPrice) : BigDecimal.ZERO;

        Map<String, Object> analysis = mevDefenseService.analyzeMevRisk(
            walletAddress, txValue, gasPriceValue, targetContract
        );

        return ResponseEntity.ok(analysis);
    }

    /**
     * Calculate recommended slippage
     * POST /api/mev/defense/calculate-slippage
     */
    @PostMapping("/defense/calculate-slippage")
    public ResponseEntity<Map<String, Object>> calculateSlippage(@RequestBody Map<String, Object> request) {
        Integer riskScore = (Integer) request.get("riskScore");
        
        if (riskScore == null) {
            riskScore = 50; // Default
        }

        BigDecimal recommendedSlippage = mevDefenseService.calculateRecommendedSlippage(riskScore);

        Map<String, Object> response = new HashMap<>();
        response.put("recommendedSlippage", recommendedSlippage);
        response.put("riskScore", riskScore);

        return ResponseEntity.ok(response);
    }

    /**
     * Route transaction via Flashbots
     * POST /api/mev/defense/route-flashbots
     */
    @PostMapping("/defense/route-flashbots")
    public ResponseEntity<Map<String, Object>> routeViaFlashbots(@RequestBody Map<String, Object> request) {
        String rawTransaction = (String) request.get("rawTransaction");

        if (rawTransaction == null || rawTransaction.isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "Raw transaction is required")
            );
        }

        Map<String, Object> result = mevDefenseService.routeViaFlashbots(rawTransaction);
        return ResponseEntity.ok(result);
    }

    /**
     * Block a MEV bot
     * POST /api/mev/defense/block-bot
     */
    @PostMapping("/defense/block-bot")
    public ResponseEntity<Map<String, Object>> blockBot(@RequestBody Map<String, Object> request) {
        String botAddress = (String) request.get("botAddress");
        String reason = (String) request.get("reason");

        if (botAddress == null || botAddress.isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "Bot address is required")
            );
        }

        boolean success = mevDefenseService.blockMevBot(botAddress, reason);

        Map<String, Object> response = new HashMap<>();
        response.put("success", success);
        response.put("botAddress", botAddress);
        response.put("message", success ? "Bot blocked successfully" : "Failed to block bot");

        return ResponseEntity.ok(response);
    }

    /**
     * Unblock a MEV bot
     * POST /api/mev/defense/unblock-bot
     */
    @PostMapping("/defense/unblock-bot")
    public ResponseEntity<Map<String, Object>> unblockBot(@RequestBody Map<String, Object> request) {
        String botAddress = (String) request.get("botAddress");

        if (botAddress == null || botAddress.isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "Bot address is required")
            );
        }

        boolean success = mevDefenseService.unblockMevBot(botAddress);

        Map<String, Object> response = new HashMap<>();
        response.put("success", success);
        response.put("botAddress", botAddress);
        response.put("message", success ? "Bot unblocked successfully" : "Failed to unblock bot");

        return ResponseEntity.ok(response);
    }

    /**
     * Check if address is blocked
     * GET /api/mev/defense/is-blocked/{address}
     */
    @GetMapping("/defense/is-blocked/{address}")
    public ResponseEntity<Map<String, Object>> isBlocked(@PathVariable String address) {
        boolean isBlocked = mevDefenseService.shouldBlock(address);
        boolean isMevBot = mevDetectionService.isMevBot(address);

        Map<String, Object> response = new HashMap<>();
        response.put("address", address);
        response.put("isBlocked", isBlocked);
        response.put("isMevBot", isMevBot);

        return ResponseEntity.ok(response);
    }

    /**
     * Get defense system status
     * GET /api/mev/defense/status
     */
    @GetMapping("/defense/status")
    public ResponseEntity<Map<String, Object>> getDefenseStatus() {
        Map<String, Object> status = mevDefenseService.getDefenseStatus();
        return ResponseEntity.ok(status);
    }

    /**
     * Enable/disable defense system
     * POST /api/mev/defense/toggle
     */
    @PostMapping("/defense/toggle")
    public ResponseEntity<Map<String, Object>> toggleDefenseSystem(@RequestBody Map<String, Object> request) {
        Boolean enabled = (Boolean) request.get("enabled");

        if (enabled == null) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "enabled field is required")
            );
        }

        mevDefenseService.setDefenseSystemEnabled(enabled);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("enabled", enabled);
        response.put("message", enabled ? "Defense system enabled" : "Defense system disabled");

        return ResponseEntity.ok(response);
    }

    /**
     * Trigger manual MEV scan
     * POST /api/mev/scan/trigger
     */
    @PostMapping("/scan/trigger")
    public ResponseEntity<Map<String, Object>> triggerScan(@RequestBody Map<String, Object> request) {
        Integer hours = (Integer) request.getOrDefault("hours", 1);

        log.info("Triggering manual MEV scan for last {} hours", hours);

        try {
            java.time.LocalDateTime startTime = java.time.LocalDateTime.now().minusHours(hours);
            List<MevAttack> detectedAttacks = mevDetectionService.detectSandwichAttacks(startTime);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("attacksDetected", detectedAttacks.size());
            response.put("attacks", detectedAttacks);
            response.put("scannedHours", hours);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error during MEV scan: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                Map.of("error", e.getMessage())
            );
        }
    }

    /**
     * Get protection recommendations
     * POST /api/mev/defense/recommendations
     */
    @PostMapping("/defense/recommendations")
    public ResponseEntity<Map<String, Object>> getProtectionRecommendations(@RequestBody Map<String, Object> request) {
        String transactionValue = (String) request.get("transactionValue");
        String targetContract = (String) request.get("targetContract");

        BigDecimal txValue = transactionValue != null ? new BigDecimal(transactionValue) : BigDecimal.ZERO;

        Map<String, Object> recommendations = mevDefenseService.getProtectionRecommendations(txValue, targetContract);
        return ResponseEntity.ok(recommendations);
    }
}
