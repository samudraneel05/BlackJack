package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.BotAnalysisResult;
import com.blackjack.botdetection.dto.MLPredictionRequest;
import com.blackjack.botdetection.dto.MLPredictionResult;
import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.model.DetectedBot.BotCategory;
import com.blackjack.botdetection.model.DetectedBot.RiskLevel;
import com.blackjack.botdetection.model.Trade;
import com.blackjack.botdetection.repository.DetectedBotRepository;
import com.blackjack.botdetection.repository.TradeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for bot detection and classification logic
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class BotDetectionService {

    private final TradeRepository tradeRepository;
    private final DetectedBotRepository detectedBotRepository;
    private final MLBotDetectionService mlBotDetectionService;

    @Value("${bot-detection.good-bot-min-score:60}")
    private int GOOD_BOT_MIN_SCORE;

    @Value("${bot-detection.bad-bot-min-score:80}")
    private int BAD_BOT_MIN_SCORE;

    @Value("${bot-detection.liquidity-threshold:1000}")
    private BigDecimal LIQUIDITY_THRESHOLD;

    @Value("${bot-detection.fast-reaction-threshold:1.0}")
    private double FAST_REACTION_THRESHOLD;

    /**
     * Analyze a wallet address for bot behavior
     * ML-FIRST strategy: Try ML prediction, fallback to rules if unavailable
     */
    @Transactional
    public BotAnalysisResult analyzeWallet(String walletAddress) {
        log.info("🤖 Analyzing wallet (ML-FIRST): {}", walletAddress);

        List<Trade> trades = tradeRepository.findByWalletAddressOrderByTimestampDesc(walletAddress);
        
        if (trades.isEmpty()) {
            log.debug("No trades found for wallet: {}", walletAddress);
            return BotAnalysisResult.builder()
                .score(0)
                .signals(new ArrayList<>())
                .build();
        }

        // TRY ML FIRST
        com.blackjack.botdetection.dto.MLPredictionResult mlResult = 
            mlBotDetectionService.predictWithML(walletAddress, trades);
        
        if (mlResult.getMlEnabled() != null && mlResult.getMlEnabled()) {
            log.info("✅ Using ML prediction for {}: {} (confidence: {:.2f}%, method: {})",
                walletAddress, 
                mlResult.getCategory(),
                mlResult.getConfidence() * 100,
                mlResult.getMethod()
            );
            return convertMLToAnalysisResult(walletAddress, trades, mlResult);
        }
        
        // FALLBACK TO RULES
        log.warn("⚠️ ML unavailable for {}, using rule-based analysis", walletAddress);
        return analyzeWalletWithRules(trades, walletAddress);
    }

    /**
     * Rule-based analysis (FALLBACK when ML unavailable)
     */
    private BotAnalysisResult analyzeWalletWithRules(List<Trade> trades, String walletAddress) {
        List<String> signals = new ArrayList<>();
        int score = 0;

        // 1. Analyze reaction time (fast reactions = bot)
        Double avgReactionTime = calculateAverageReactionTime(trades);
        log.debug("Wallet {}: Average reaction time = {} seconds (threshold: {})", 
                 walletAddress, avgReactionTime, FAST_REACTION_THRESHOLD);
        if (avgReactionTime != null && avgReactionTime < FAST_REACTION_THRESHOLD) {
            signals.add("Fast reaction time: " + String.format("%.2f", avgReactionTime) + "s");
            score += 20;
        }

        // 2. Analyze trading pattern consistency
        Double patternConsistency = analyzeTradingPatternConsistency(trades);
        if (patternConsistency != null && patternConsistency > 0.8) {
            signals.add("High trading pattern consistency: " + String.format("%.2f%%", patternConsistency * 100));
            score += 25;
        }

        // 3. Check for precision trading (round numbers)
        boolean hasPrecisionTrading = checkPrecisionTrading(trades);
        if (hasPrecisionTrading) {
            signals.add("Precision trading detected (exact round numbers)");
            score += 15;
        }

        // 4. Check for 24/7 trading activity
        int uniqueHours = calculateUniqueHoursTraded(trades);
        boolean has24x7Activity = uniqueHours >= 20;
        if (has24x7Activity) {
            signals.add("24/7 trading activity: " + uniqueHours + " unique hours");
            score += 20;
        }

        // 5. Check for multi-pool monitoring (not implemented yet - requires pool data)
        boolean hasMultiPoolActivity = false;

        // 6. Calculate liquidity provided
        BigDecimal liquidityProvided = calculateLiquidityProvided(trades);

        // Determine bot type
        String botType = determineBotType(signals, liquidityProvided);

        return BotAnalysisResult.builder()
            .score(score)
            .signals(signals)
            .avgReactionTime(avgReactionTime)
            .tradingPatternConsistency(patternConsistency)
            .hasPrecisionTrading(hasPrecisionTrading)
            .has24x7Activity(has24x7Activity)
            .hasMultiPoolActivity(hasMultiPoolActivity)
            .liquidityProvided(liquidityProvided)
            .botType(botType)
            .uniqueHoursTraded(uniqueHours)
            .build();
    }

    /**
     * Classify a wallet as GOOD_BOT, BAD_BOT, SUSPICIOUS, or HUMAN
     * Uses ML prediction if available, otherwise falls back to score-based rules
     */
    @Transactional
    public DetectedBot classifyAndSaveBot(String walletAddress, BotAnalysisResult analysis) {
        BotCategory category;
        RiskLevel riskLevel;

        int score = analysis.getScore();
        BigDecimal liquidity = analysis.getLiquidityProvided();

        // Check if we have an ML-based category from convertMLToAnalysisResult
        // ML signals start with "ML:" 
        boolean hasMLPrediction = analysis.getSignals() != null && 
            !analysis.getSignals().isEmpty() && 
            analysis.getSignals().get(0).startsWith("ML:");

        if (hasMLPrediction) {
            // Extract ML category from signals (format: "ML: BAD_BOT (100%)")
            String mlSignal = analysis.getSignals().get(0);
            if (mlSignal.contains("BAD_BOT")) {
                category = BotCategory.BAD_BOT;
                riskLevel = determineRiskLevel(score > 0 ? score : 80); // Use score or default high
            } else if (mlSignal.contains("GOOD_BOT")) {
                category = BotCategory.GOOD_BOT;
                riskLevel = RiskLevel.LOW;
            } else {
                category = BotCategory.HUMAN;
                riskLevel = RiskLevel.NONE;
            }
            log.info("✅ Using ML classification for {}: {} (signal: {})", 
                walletAddress, category, mlSignal);
        } else {
            // Fallback: Rule-based classification using score thresholds
            log.warn("⚠️ No ML prediction for {}, using rule-based classification", walletAddress);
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
     * Calculate average reaction time between trades
     */
    private Double calculateAverageReactionTime(List<Trade> trades) {
        if (trades.size() < 2) return null;

        List<Duration> intervals = new ArrayList<>();
        for (int i = 0; i < trades.size() - 1; i++) {
            Duration interval = Duration.between(trades.get(i + 1).getTimestamp(), trades.get(i).getTimestamp());
            intervals.add(interval);
            log.debug("Trade interval {}: {} -> {} = {} seconds", 
                     i, trades.get(i + 1).getTimestamp(), trades.get(i).getTimestamp(), interval.getSeconds());
        }

        double avgSeconds = intervals.stream()
            .mapToLong(Duration::getSeconds)
            .average()
            .orElse(0.0);

        log.debug("Calculated average reaction time: {} seconds from {} intervals", avgSeconds, intervals.size());
        return avgSeconds;
    }

    /**
     * Analyze trading pattern consistency
     */
    private Double analyzeTradingPatternConsistency(List<Trade> trades) {
        if (trades.size() < 3) return null;

        List<Long> intervals = new ArrayList<>();
        for (int i = 0; i < trades.size() - 1; i++) {
            long seconds = Duration.between(trades.get(i + 1).getTimestamp(), trades.get(i).getTimestamp()).getSeconds();
            intervals.add(seconds);
        }

        // Calculate coefficient of variation (lower = more consistent)
        double mean = intervals.stream().mapToLong(Long::longValue).average().orElse(0.0);
        double variance = intervals.stream()
            .mapToDouble(i -> Math.pow(i - mean, 2))
            .average()
            .orElse(0.0);
        double stdDev = Math.sqrt(variance);
        
        if (mean == 0) return 0.0;
        
        double coefficientOfVariation = stdDev / mean;
        
        // Convert to consistency score (0-1, higher = more consistent)
        return Math.max(0, 1 - coefficientOfVariation);
    }

    /**
     * Check if trades use precision/round numbers
     */
    private boolean checkPrecisionTrading(List<Trade> trades) {
        long precisionCount = trades.stream()
            .filter(trade -> {
                BigDecimal amount = trade.getAmount();
                // Check if amount is a round number (e.g., 1.0, 10.0, 100.0)
                BigDecimal remainder = amount.remainder(BigDecimal.ONE);
                return remainder.compareTo(BigDecimal.ZERO) == 0;
            })
            .count();

        // If more than 60% of trades are round numbers
        return (double) precisionCount / trades.size() > 0.6;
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
     * Determine bot type based on signals
     */
    private String determineBotType(List<String> signals, BigDecimal liquidity) {
        String allSignals = String.join(" ", signals).toLowerCase();

        if (liquidity != null && liquidity.compareTo(LIQUIDITY_THRESHOLD) >= 0) {
            if (allSignals.contains("precision") || allSignals.contains("pattern")) {
                return "Market Maker";
            }
            return "Arbitrage Bot";
        }

        if (allSignals.contains("fast reaction")) {
            return "Automated Trader";
        }

        return "Unknown";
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
     * OPTIMIZED: Uses DB-level pagination + caching (2 second TTL)
     */
    @Cacheable(value = "recentWallets", key = "#limit")
    @Transactional(readOnly = true)
    public List<DetectedBot> getAllDetectedWallets(int limit) {
        log.debug("Fetching recent wallet activity (limit: {})", limit);
        
        // Use DB-level pagination - sorts and limits at database level (fast!)
        Pageable pageable = PageRequest.of(0, limit, Sort.by("detectedAt").descending());
        return detectedBotRepository.findTopNRecentWallets(pageable);
    }

    /**
     * Convert ML prediction result to BotAnalysisResult format
     */
    private BotAnalysisResult convertMLToAnalysisResult(
            String walletAddress,
            List<Trade> trades,
            com.blackjack.botdetection.dto.MLPredictionResult mlResult) {
        
        List<String> signals = new ArrayList<>();
        signals.add("ML: " + mlResult.getCategory() + " (" + String.format("%.0f%%", mlResult.getConfidence() * 100) + ")");
        signals.add("Method: " + mlResult.getMethod());
        
        if (mlResult.getProbabilities() != null) {
            mlResult.getProbabilities().forEach((category, prob) -> 
                signals.add(String.format("P(%s): %.1f%%", category, prob * 100))
            );
        }
        
        BigDecimal liquidity = calculateLiquidityProvided(trades);
        Double avgReactionTime = calculateAverageReactionTime(trades);
        int uniqueHours = calculateUniqueHoursTraded(trades);
        
        String botType = mlResult.getCategory() == BotCategory.BAD_BOT ? "MEV Bot" :
                        mlResult.getCategory() == BotCategory.GOOD_BOT ? "Market Maker" : "Human Trader";
        
        return BotAnalysisResult.builder()
            .score(mlResult.getBotScore())
            .signals(signals)
            .avgReactionTime(avgReactionTime)
            .tradingPatternConsistency(analyzeTradingPatternConsistency(trades))
            .hasPrecisionTrading(false)
            .has24x7Activity(uniqueHours >= 20)
            .hasMultiPoolActivity(false)
            .liquidityProvided(liquidity)
            .botType(botType)
            .uniqueHoursTraded(uniqueHours)
            .build();
    }
}
