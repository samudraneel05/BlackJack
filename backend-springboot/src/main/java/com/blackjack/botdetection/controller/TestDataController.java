package com.blackjack.botdetection.controller;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.repository.DetectedBotRepository;

/**
 * Controller for generating test data
 */
@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = "*")
public class TestDataController {

    private static final Logger log = LoggerFactory.getLogger(TestDataController.class);
    private final Random random = new Random();

    @Autowired
    private DetectedBotRepository detectedBotRepository;

    /**
     * Generate test bot data
     * POST /api/test/generate-bots?count=50
     */
    @PostMapping("/generate-bots")
    public ResponseEntity<Map<String, Object>> generateTestBots(
            @RequestParam(defaultValue = "50") int count) {
        
        log.info("Generating {} test bots", count);

        try {
            List<DetectedBot> bots = new ArrayList<>();
            
            for (int i = 0; i < count; i++) {
                DetectedBot bot = new DetectedBot();
                
                // Generate random wallet address
                bot.setWalletAddress(generateRandomAddress());
                
                // Random bot score (0-100)
                int botScore = random.nextInt(101);
                bot.setBotScore(botScore);
                
                // Random category based on score
                if (botScore < 30) {
                    bot.setCategory(DetectedBot.BotCategory.HUMAN);
                } else if (botScore < 60) {
                    bot.setCategory(DetectedBot.BotCategory.GOOD_BOT);
                } else {
                    bot.setCategory(DetectedBot.BotCategory.BAD_BOT);
                }
                
                // Set risk level
                if (botScore >= 80) {
                    bot.setRiskLevel(DetectedBot.RiskLevel.HIGH);
                } else if (botScore >= 50) {
                    bot.setRiskLevel(DetectedBot.RiskLevel.MEDIUM);
                } else {
                    bot.setRiskLevel(DetectedBot.RiskLevel.LOW);
                }
                
                // Random flags
                bot.setIsFlagged(botScore >= 70);
                bot.setFlaggedOnChain(botScore >= 85);
                
                // Random liquidity
                bot.setLiquidityProvided(BigDecimal.valueOf(random.nextDouble() * 10.0));
                
                // Random detection time within last 5 minutes
                LocalDateTime now = LocalDateTime.now();
                int minutesAgo = random.nextInt(5);
                int secondsAgo = random.nextInt(60);
                bot.setDetectedAt(now.minusMinutes(minutesAgo).minusSeconds(secondsAgo));
                
                bots.add(bot);
            }
            
            // Save all bots
            detectedBotRepository.saveAll(bots);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Generated " + count + " test bots");
            response.put("count", count);
            
            log.info("Successfully generated {} test bots", count);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error generating test bots", e);
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("error", e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    /**
     * Clear all bot data
     * POST /api/test/clear-bots
     */
    @PostMapping("/clear-bots")
    public ResponseEntity<Map<String, Object>> clearBots() {
        log.info("Clearing all bot data");
        
        try {
            long count = detectedBotRepository.count();
            detectedBotRepository.deleteAll();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Cleared all bot data");
            response.put("deletedCount", count);
            
            log.info("Successfully cleared {} bots", count);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error clearing bots", e);
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("error", e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    private String generateRandomAddress() {
        StringBuilder address = new StringBuilder("0x");
        String chars = "0123456789abcdef";
        for (int i = 0; i < 40; i++) {
            address.append(chars.charAt(random.nextInt(chars.length())));
        }
        return address.toString();
    }
}
