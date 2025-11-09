package com.blackjack.botdetection.controller;

import com.blackjack.botdetection.dto.BotAnalysisResult;
import com.blackjack.botdetection.dto.BotStatusResponse;
import com.blackjack.botdetection.dto.TradeResponse;
import com.blackjack.botdetection.dto.UserAnalyticsResponse;
import com.blackjack.botdetection.dto.WalletNetworkResponse;
import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.service.BotDetectionService;
import com.blackjack.botdetection.service.TradeService;
import com.blackjack.botdetection.service.UserAnalyticsService;
import com.blackjack.botdetection.service.WalletNetworkService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Controller for user-related endpoints
 */
@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
@Slf4j
@RequiredArgsConstructor
public class UserController {

    private final BotDetectionService botDetectionService;
    private final TradeService tradeService;
    private final UserAnalyticsService userAnalyticsService;
    private final WalletNetworkService walletNetworkService;

    /**
     * GET /api/user/:address/status
     * Check if a user is a bot
     */
    @GetMapping("/{address}/status")
    public ResponseEntity<BotStatusResponse> getUserStatus(@PathVariable String address) {
        log.info("Checking bot status for address: {}", address);

        try {
            // Check if already detected
            Optional<DetectedBot> existingBot = botDetectionService.getBotStatus(address);

            if (existingBot.isPresent()) {
                DetectedBot bot = existingBot.get();
                BotStatusResponse response = convertToBotStatusResponse(bot);
                return ResponseEntity.ok(response);
            }

            // Perform new analysis
            BotAnalysisResult analysis = botDetectionService.analyzeWallet(address);
            DetectedBot bot = botDetectionService.classifyAndSaveBot(address, analysis);
            
            BotStatusResponse response = convertToBotStatusResponse(bot);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error checking bot status for {}", address, e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/user/:address/trades
     * Get all trades for a user
     */
    @GetMapping("/{address}/trades")
    public ResponseEntity<Map<String, Object>> getUserTrades(@PathVariable String address) {
        log.info("Fetching trades for address: {}", address);

        try {
            List<TradeResponse> trades = tradeService.getTradesByWallet(address);
            Long totalCount = tradeService.getTotalTradeCount(address);

            Map<String, Object> response = new HashMap<>();
            response.put("address", address);
            response.put("trades", trades);
            response.put("totalCount", totalCount);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error fetching trades for {}", address, e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/user/:address/analytics
     * Get analytics for a user
     */
    @GetMapping("/{address}/analytics")
    public ResponseEntity<UserAnalyticsResponse> getUserAnalytics(@PathVariable String address) {
        log.info("Fetching analytics for address: {}", address);

        try {
            Optional<UserAnalyticsResponse> analytics = userAnalyticsService.getAnalyticsResponse(address);

            if (analytics.isPresent()) {
                return ResponseEntity.ok(analytics.get());
            }

            // Create new analytics if not found
            userAnalyticsService.getOrCreateAnalytics(address);
            return userAnalyticsService.getAnalyticsResponse(address)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());

        } catch (Exception e) {
            log.error("Error fetching analytics for {}", address, e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * POST /api/user/:address/analyze
     * Force re-analysis of a user
     */
    @PostMapping("/{address}/analyze")
    public ResponseEntity<BotStatusResponse> analyzeUser(@PathVariable String address) {
        log.info("Forcing re-analysis for address: {}", address);

        try {
            // Perform fresh analysis
            BotAnalysisResult analysis = botDetectionService.analyzeWallet(address);
            DetectedBot bot = botDetectionService.classifyAndSaveBot(address, analysis);
            
            // Update analytics
            userAnalyticsService.updateWithBotDetection(address, bot);

            BotStatusResponse response = convertToBotStatusResponse(bot);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error analyzing user {}", address, e);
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
            .tradeCount(tradeService.getTotalTradeCount(bot.getWalletAddress()).intValue())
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
    
    /**
     * GET /api/user/:address/network
     * Get trading network graph for a wallet
     */
    @GetMapping("/{address}/network")
    public ResponseEntity<WalletNetworkResponse> getWalletNetwork(@PathVariable String address) {
        log.info("Building trading network for address: {}", address);
        
        try {
            WalletNetworkResponse network = walletNetworkService.buildTradingNetwork(address);
            return ResponseEntity.ok(network);
        } catch (Exception e) {
            log.error("Error building network for address {}: {}", address, e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
