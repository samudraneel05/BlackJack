package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.BotAnalysisResult;
import com.blackjack.botdetection.dto.MLDetectionResponse;
import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.model.DetectedBot.BotCategory;
import com.blackjack.botdetection.model.DetectedBot.RiskLevel;
import com.blackjack.botdetection.model.Trade;
import com.blackjack.botdetection.repository.DetectedBotRepository;
import com.blackjack.botdetection.repository.TradeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for bot detection and classification logic
 * Now uses ML API instead of rule-based detection
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class BotDetectionService {

    private final TradeRepository tradeRepository;
    private final DetectedBotRepository detectedBotRepository;
    private final MLBotDetectionService mlBotDetectionService;
    private final MevDetectionService mevDetectionService;

    @Value("${bot-detection.good-bot-min-score:60}")
    private int GOOD_BOT_MIN_SCORE;

    @Value("${bot-detection.bad-bot-min-score:80}")
    private int BAD_BOT_MIN_SCORE;

    @Value("${bot-detection.liquidity-threshold:1000}")
    private BigDecimal LIQUIDITY_THRESHOLD;

    @Value("${bot-detection.fast-reaction-threshold:1.0}")
    private double FAST_REACTION_THRESHOLD;

    /**
     * Analyze a wallet address for bot behavior using ML API and MEV detection
     */
    @Transactional
    public BotAnalysisResult analyzeWallet(String walletAddress) {
        log.info("Analyzing wallet for bot behavior using ML API and MEV detection: {}", walletAddress);

        List<Trade> trades = tradeRepository.findByWalletAddressOrderByTimestampDesc(walletAddress);
        
        if (trades.isEmpty()) {
            log.debug("No trades found for wallet: {}", walletAddress);
            return BotAnalysisResult.builder()
                .score(0)
                .signals(new ArrayList<>())
                .build();
        }

        // Call ML API for detection
        MLDetectionResponse mlResponse = mlBotDetectionService.detectBot(walletAddress, trades);
        
        if (mlResponse == null) {
            log.warn("ML API returned null for wallet: {}, falling back to basic analysis", walletAddress);
            return createFallbackAnalysis(trades);
        }

        // Convert ML response to BotAnalysisResult
        List<String> signals = new ArrayList<>();
        signals.add("ML Prediction: " + mlResponse.getPrediction());
        signals.add("Confidence: " + String.format("%.2f%%", mlResponse.getConfidence() * 100));
        signals.add("Method: " + mlResponse.getMethod());
        
        // Add model-specific insights
        if (mlResponse.getModels() != null) {
            signals.add("Models: Supervised + Isolation Forest + Rule-Based + Meta-Model");
        }

        // Check for MEV bot activity
        boolean isMevBot = mevDetectionService.isMevBot(walletAddress);
        boolean isBlockedMevBot = mevDetectionService.isBlockedMevBot(walletAddress);
        
        if (isMevBot) {
            signals.add("⚠️ DETECTED AS MEV BOT");
            if (isBlockedMevBot) {
                signals.add("🚫 MEV Bot is BLOCKED by defense system");
            }
        }

        // Calculate liquidity provided
        BigDecimal liquidityProvided = calculateLiquidityProvided(trades);

        // Determine bot type from ML prediction or MEV status
        String botType = determineBotTypeFromML(mlResponse.getPrediction(), liquidityProvided);
        if (isMevBot) {
            botType = "MEV Bot (Sandwich/Frontrunner)";
        }

        // Calculate unique hours traded
        int uniqueHours = calculateUniqueHoursTraded(trades);

        // Boost score if MEV bot
        int finalScore = mlResponse.getBotScore();
        if (isMevBot) {
            finalScore = Math.max(finalScore, 85); // MEV bots are high risk
        }

        return BotAnalysisResult.builder()
            .score(finalScore)
            .signals(signals)
            .avgReactionTime(null) // ML handles this internally
            .tradingPatternConsistency(mlResponse.getConfidence())
            .hasPrecisionTrading(mlResponse.getIsBot())
            .has24x7Activity(uniqueHours >= 20)
            .hasMultiPoolActivity(false)
            .liquidityProvided(liquidityProvided)
            .botType(botType)
            .uniqueHoursTraded(uniqueHours)
            .build();
    }

    /**
     * Fallback analysis if ML API is unavailable
     */
    private BotAnalysisResult createFallbackAnalysis(List<Trade> trades) {
        List<String> signals = new ArrayList<>();
        signals.add("ML API unavailable - using fallback");
        
        BigDecimal liquidityProvided = calculateLiquidityProvided(trades);
        int uniqueHours = calculateUniqueHoursTraded(trades);
        
        return BotAnalysisResult.builder()
            .score(0)
            .signals(signals)
            .liquidityProvided(liquidityProvided)
            .botType("Unknown")
            .uniqueHoursTraded(uniqueHours)
            .build();
    }

    /**
     * Determine bot type from ML prediction
     */
    private String determineBotTypeFromML(String prediction, BigDecimal liquidity) {
        switch (prediction) {
            case "HUMAN":
                return "Human Trader";
            case "GOOD_BOT":
                if (liquidity != null && liquidity.compareTo(LIQUIDITY_THRESHOLD) >= 0) {
                    return "Market Maker";
                }
                return "Arbitrage Bot";
            case "BAD_BOT":
                return "Malicious Bot";
            default:
                return "Unknown";
        }
    }

    /**
     * Classify a wallet as GOOD_BOT, BAD_BOT, SUSPICIOUS, or HUMAN
     * Now uses ML prediction directly instead of score-based logic
     */
    @Transactional
    public DetectedBot classifyAndSaveBot(String walletAddress, BotAnalysisResult analysis) {
        BotCategory category;
        RiskLevel riskLevel;

        int score = analysis.getScore();
        BigDecimal liquidity = analysis.getLiquidityProvided();
        String botType = analysis.getBotType();

        // Use ML-based bot type to determine category
        // This respects the ML model's prediction instead of overriding it with scores
        if (botType != null) {
            switch (botType) {
                case "Malicious Bot":
                    category = BotCategory.BAD_BOT;
                    riskLevel = determineRiskLevel(score);
                    break;
                case "Market Maker":
                case "Arbitrage Bot":
                    category = BotCategory.GOOD_BOT;
                    riskLevel = RiskLevel.LOW;
                    break;
                case "Human Trader":
                    category = BotCategory.HUMAN;
                    riskLevel = RiskLevel.NONE;
                    break;
                default:
                    // Fallback to score-based classification for unknown types
                    if (score >= BAD_BOT_MIN_SCORE) {
                        category = BotCategory.BAD_BOT;
                        riskLevel = determineRiskLevel(score);
                    } else if (score >= GOOD_BOT_MIN_SCORE) {
                        category = BotCategory.SUSPICIOUS;
                        riskLevel = RiskLevel.MEDIUM;
                    } else {
                        category = BotCategory.HUMAN;
                        riskLevel = RiskLevel.NONE;
                    }
                    break;
            }
        } else {
            // Fallback to old score-based logic if ML is unavailable
            if (score >= BAD_BOT_MIN_SCORE) {
                category = BotCategory.BAD_BOT;
                riskLevel = determineRiskLevel(score);
            } else if (score >= GOOD_BOT_MIN_SCORE) {
                if (liquidity != null && liquidity.compareTo(LIQUIDITY_THRESHOLD) >= 0) {
                    category = BotCategory.GOOD_BOT;
                    riskLevel = RiskLevel.LOW;
                } else {
                    category = BotCategory.SUSPICIOUS;
                    riskLevel = RiskLevel.MEDIUM;
                }
            } else {
                category = BotCategory.HUMAN;
                riskLevel = RiskLevel.NONE;
            }
        }

        // Check if bot already exists
        Optional<DetectedBot> existingBot = detectedBotRepository.findByWalletAddress(walletAddress);

        DetectedBot bot;
        if (existingBot.isPresent()) {
            bot = existingBot.get();
            bot.setBotScore(score);
            bot.setCategory(category);
            bot.setRiskLevel(riskLevel);
            bot.setBotType(analysis.getBotType());
            bot.setLiquidityProvided(liquidity);
            bot.setSignals(String.join("; ", analysis.getSignals()));
            bot.setDetectedAt(LocalDateTime.now());
        } else {
            bot = DetectedBot.builder()
                .walletAddress(walletAddress)
                .botScore(score)
                .category(category)
                .riskLevel(riskLevel)
                .botType(analysis.getBotType())
                .liquidityProvided(liquidity)
                .signals(String.join("; ", analysis.getSignals()))
                .isFlagged(category == BotCategory.BAD_BOT)
                .flaggedOnChain(false)
                .detectedAt(LocalDateTime.now())
                .build();
        }

        return detectedBotRepository.save(bot);
    }

    /**
     * Calculate unique hours traded (24-hour clock)
     */
    private int calculateUniqueHoursTraded(List<Trade> trades) {
        Set<Integer> uniqueHours = trades.stream()
            .map(trade -> trade.getTimestamp().getHour())
            .collect(Collectors.toSet());
        
        return uniqueHours.size();
    }

    /**
     * Calculate total liquidity provided (sum of amounts for market makers)
     */
    private BigDecimal calculateLiquidityProvided(List<Trade> trades) {
        return trades.stream()
            .map(Trade::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /**
     * Determine risk level based on bot score
     */
    private RiskLevel determineRiskLevel(int score) {
        if (score >= 95) return RiskLevel.CRITICAL;
        if (score >= 90) return RiskLevel.HIGH;
        if (score >= 80) return RiskLevel.MEDIUM;
        return RiskLevel.LOW;
    }

    /**
     * Get all detected good bots
     */
    public List<DetectedBot> getGoodBots() {
        return detectedBotRepository.findGoodBots();
    }

    /**
     * Get all detected bad bots
     */
    public List<DetectedBot> getBadBots() {
        return detectedBotRepository.findBadBots();
    }

    /**
     * Get bot detection status for a wallet
     */
    public Optional<DetectedBot> getBotStatus(String walletAddress) {
        return detectedBotRepository.findByWalletAddress(walletAddress);
    }

    /**
     * Get all detected wallets with limit
     * Used for live feed to show recent wallet activity
     */
    public List<DetectedBot> getAllDetectedWallets(int limit) {
        log.debug("Fetching all detected wallets with limit: {}", limit);
        List<DetectedBot> allBots = detectedBotRepository.findAll();
        
        // Sort by detection time (most recent first)
        allBots.sort((a, b) -> b.getDetectedAt().compareTo(a.getDetectedAt()));
        
        // Return limited results
        return allBots.stream()
            .limit(limit)
            .collect(Collectors.toList());
    }
}
