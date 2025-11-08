package com.blackjack.botdetection.controller;

import com.blackjack.botdetection.dto.BotStatusResponse;
import com.blackjack.botdetection.dto.PriceResponse;
import com.blackjack.botdetection.dto.UserAnalyticsResponse;
import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.service.BotDetectionService;
import com.blackjack.botdetection.service.PythPriceService;
import com.blackjack.botdetection.service.UserAnalyticsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Controller for analytics and bot detection endpoints
 */
@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
@Slf4j
@RequiredArgsConstructor
public class AnalyticsController {

    private final PythPriceService pythPriceService;
    private final BotDetectionService botDetectionService;
    private final UserAnalyticsService userAnalyticsService;

    /**
     * GET /api/analytics/prices
     * Get all latest crypto prices
     */
    @GetMapping("/prices")
    public ResponseEntity<Map<String, Object>> getAllPrices() {
        log.debug("Fetching all latest prices");

        try {
            List<PriceResponse> prices = pythPriceService.getAllLatestPrices();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("prices", prices);
            response.put("timestamp", Instant.now());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error fetching prices", e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", "Failed to fetch prices");
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    /**
     * GET /api/analytics/prices/:asset
     * Get price for a specific asset
     */
    @GetMapping("/prices/{asset}")
    public ResponseEntity<Map<String, Object>> getPriceByAsset(@PathVariable String asset) {
        log.debug("Fetching price for asset: {}", asset);

        try {
            // Convert asset to symbol format (e.g., "eth" -> "ETH/USD")
            String symbol = asset.toUpperCase() + "/USD";
            
            return pythPriceService.getLatestPrice(symbol)
                .map(price -> {
                    Map<String, Object> response = new HashMap<>();
                    response.put("success", true);
                    response.put("asset", asset);
                    response.put("price", price);
                    return ResponseEntity.ok(response);
                })
                .orElseGet(() -> ResponseEntity.notFound().build());

        } catch (Exception e) {
            log.error("Error fetching price for {}", asset, e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", "Failed to fetch price");
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    /**
     * GET /api/analytics/bots/good
     * Get all good bots (market makers, arbitrage bots)
     */
    @GetMapping("/bots/good")
    public ResponseEntity<Map<String, Object>> getGoodBots() {
        log.info("Fetching good bots");

        try {
            List<DetectedBot> goodBots = botDetectionService.getGoodBots();
            
            List<BotStatusResponse> response = goodBots.stream()
                .map(this::convertToBotStatusResponse)
                .collect(Collectors.toList());

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("count", response.size());
            result.put("bots", response);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching good bots", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/analytics/bots/bad
     * Get all bad bots (malicious)
     */
    @GetMapping("/bots/bad")
    public ResponseEntity<Map<String, Object>> getBadBots() {
        log.info("Fetching bad bots");

        try {
            List<DetectedBot> badBots = botDetectionService.getBadBots();
            
            List<BotStatusResponse> response = badBots.stream()
                .map(this::convertToBotStatusResponse)
                .collect(Collectors.toList());

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("count", response.size());
            result.put("bots", response);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching bad bots", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/analytics/bots/all
     * Get all detected bots
     */
    @GetMapping("/bots/all")
    public ResponseEntity<Map<String, Object>> getAllBots(
            @RequestParam(required = false) String category) {
        log.info("Fetching all bots with category filter: {}", category);

        try {
            List<DetectedBot> allBots;

            if (category != null && !category.isEmpty()) {
                DetectedBot.BotCategory botCategory = DetectedBot.BotCategory.valueOf(category.toUpperCase());
                allBots = botDetectionService.getBotStatus(null)
                    .stream()
                    .filter(bot -> bot.getCategory() == botCategory)
                    .toList();
            } else {
                // Get both good and bad bots
                allBots = botDetectionService.getGoodBots();
                allBots.addAll(botDetectionService.getBadBots());
            }

            List<BotStatusResponse> response = allBots.stream()
                .map(this::convertToBotStatusResponse)
                .collect(Collectors.toList());

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("count", response.size());
            result.put("bots", response);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching all bots", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/analytics/users/flagged
     * Get all flagged users
     */
    @GetMapping("/users/flagged")
    public ResponseEntity<Map<String, Object>> getFlaggedUsers() {
        log.info("Fetching flagged users");

        try {
            List<UserAnalyticsResponse> flaggedUsers = userAnalyticsService.getFlaggedUsers();

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("count", flaggedUsers.size());
            result.put("users", flaggedUsers);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching flagged users", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/analytics/users/top
     * Get top traders by trade count
     */
    @GetMapping("/users/top")
    public ResponseEntity<Map<String, Object>> getTopTraders(
            @RequestParam(defaultValue = "10") int limit) {
        log.info("Fetching top {} traders", limit);

        try {
            List<UserAnalyticsResponse> topTraders = userAnalyticsService.getTopTraders(limit);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("count", topTraders.size());
            result.put("users", topTraders);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching top traders", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/analytics/users/suspicious
     * Get suspicious users (high bot score but not flagged)
     */
    @GetMapping("/users/suspicious")
    public ResponseEntity<Map<String, Object>> getSuspiciousUsers() {
        log.info("Fetching suspicious users");

        try {
            List<UserAnalyticsResponse> suspiciousUsers = userAnalyticsService.getSuspiciousUsers();

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("count", suspiciousUsers.size());
            result.put("users", suspiciousUsers);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching suspicious users", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/analytics/stats
     * Get overall system statistics
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        log.info("Fetching system statistics");

        try {
            List<DetectedBot> goodBots = botDetectionService.getGoodBots();
            List<DetectedBot> badBots = botDetectionService.getBadBots();
            List<UserAnalyticsResponse> flaggedUsers = userAnalyticsService.getFlaggedUsers();
            
            // Total scanned should be the total number of all detected wallets
            List<DetectedBot> allDetectedWallets = botDetectionService.getAllDetectedWallets(Integer.MAX_VALUE);
            int totalScanned = allDetectedWallets.size();
            int botsDetected = goodBots.size() + badBots.size();

            Map<String, Object> stats = new HashMap<>();
            stats.put("totalScanned", totalScanned);
            stats.put("botsDetected", botsDetected);
            stats.put("totalGoodBots", goodBots.size());
            stats.put("totalBadBots", badBots.size());
            stats.put("totalFlaggedUsers", flaggedUsers.size());
            stats.put("timestamp", Instant.now());

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("stats", stats);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching system stats", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/analytics/activity/recent
     * Get recent wallet activity including all categories (for live feed)
     */
    @GetMapping("/activity/recent")
    public ResponseEntity<Map<String, Object>> getRecentActivity(
            @RequestParam(defaultValue = "50") int limit) {
        log.info("Fetching recent wallet activity (limit: {})", limit);

        try {
            List<DetectedBot> allWallets = botDetectionService.getAllDetectedWallets(limit);
            
            List<BotStatusResponse> response = allWallets.stream()
                .map(this::convertToBotStatusResponse)
                .collect(Collectors.toList());

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("count", response.size());
            result.put("bots", response);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error fetching recent activity", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Convert DetectedBot to BotStatusResponse
     */
    private BotStatusResponse convertToBotStatusResponse(DetectedBot bot) {
        List<String> signals = bot.getSignals() != null 
            ? List.of(bot.getSignals().split("; "))
            : List.of();

        return BotStatusResponse.builder()
            .walletAddress(bot.getWalletAddress())
            .isBot(bot.getCategory() != DetectedBot.BotCategory.HUMAN)
            .botScore(bot.getBotScore())
            .category(bot.getCategory())
            .botType(bot.getBotType())
            .riskLevel(bot.getRiskLevel())
            .reason(determineReason(bot))
            .signals(signals)
            .liquidityProvided(bot.getLiquidityProvided())
            .isFlagged(bot.getIsFlagged())
            .flaggedOnChain(bot.getFlaggedOnChain())
            .detectedAt(bot.getDetectedAt())
            .build();
    }

    /**
     * Determine reason text based on bot category
     */
    private String determineReason(DetectedBot bot) {
        switch (bot.getCategory()) {
            case GOOD_BOT:
                return "Automated trading bot providing liquidity (Market Maker or Arbitrage Bot)";
            case BAD_BOT:
                return "Malicious bot detected with suspicious trading patterns";
            case SUSPICIOUS:
                return "Suspicious activity detected, requires further analysis";
            case HUMAN:
            default:
                return "Normal human trading behavior";
        }
    }
}
