package com.blackjack.botdetection.service;

import com.blackjack.botdetection.model.*;
import com.blackjack.botdetection.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for detecting MEV attacks (sandwich, frontrunning, backrunning)
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class MevDetectionService {

    private final MevAttackRepository mevAttackRepository;
    private final MevBotRepository mevBotRepository;
    private final MevVictimRepository mevVictimRepository;
    private final TradeRepository tradeRepository;
    private final PythPriceService pythPriceService;

    // Detection thresholds
    private static final BigDecimal MIN_EXTRACTED_VALUE = new BigDecimal("0.01"); // 0.01 ETH
    private static final long MIN_GAS_PRICE_DIFF_GWEI = 1; // 1 Gwei difference
    private static final int MAX_TIME_DIFF_SECONDS = 60; // Transactions within 60 seconds
    private static final int MAX_BLOCK_DISTANCE = 5;

    /**
     * Detect sandwich attacks by analyzing transaction patterns
     */
    @Transactional
    public List<MevAttack> detectSandwichAttacks(LocalDateTime startTime) {
        log.info("🔍 Scanning for sandwich attacks since {}", startTime);

        List<Trade> recentTrades = tradeRepository.findByTimestampAfter(startTime);
        log.info("Analyzing {} recent trades for sandwich patterns", recentTrades.size());

        List<MevAttack> detectedAttacks = new ArrayList<>();

        // Group trades by target contract and time window
        Map<String, List<Trade>> tradesByContract = recentTrades.stream()
            .collect(Collectors.groupingBy(
                trade -> trade.getTargetContract() != null ? trade.getTargetContract() : "unknown"
            ));

        for (Map.Entry<String, List<Trade>> entry : tradesByContract.entrySet()) {
            List<Trade> contractTrades = entry.getValue();
            if (contractTrades.size() < 3) continue;

            // Sort by timestamp
            contractTrades.sort(Comparator.comparing(Trade::getTimestamp));

            // Look for sandwich patterns (3 consecutive trades)
            for (int i = 0; i < contractTrades.size() - 2; i++) {
                Trade frontTrade = contractTrades.get(i);
                Trade victimTrade = contractTrades.get(i + 1);
                Trade backTrade = contractTrades.get(i + 2);

                MevAttack sandwich = analyzeSandwichPattern(frontTrade, victimTrade, backTrade);
                if (sandwich != null) {
                    detectedAttacks.add(sandwich);
                    log.warn("🚨 SANDWICH ATTACK DETECTED: Attacker={}, Victim={}, Value={}",
                        sandwich.getAttackerAddress(),
                        sandwich.getVictimAddress(),
                        sandwich.getExtractedValueUsd());
                }
            }
        }

        if (!detectedAttacks.isEmpty()) {
            mevAttackRepository.saveAll(detectedAttacks);
            log.info("✅ Detected and saved {} sandwich attacks", detectedAttacks.size());
        }

        return detectedAttacks;
    }

    /**
     * Analyze three trades for sandwich attack pattern
     */
    private MevAttack analyzeSandwichPattern(Trade front, Trade victim, Trade back) {
        // Check if same trader for front and back (sandwich pattern)
        if (!front.getWalletAddress().equalsIgnoreCase(back.getWalletAddress())) {
            return null;
        }

        // Check if trades are close in time
        long timeDiffFrontVictim = ChronoUnit.SECONDS.between(front.getTimestamp(), victim.getTimestamp());
        long timeDiffVictimBack = ChronoUnit.SECONDS.between(victim.getTimestamp(), back.getTimestamp());

        if (timeDiffFrontVictim > MAX_TIME_DIFF_SECONDS || timeDiffVictimBack > MAX_TIME_DIFF_SECONDS) {
            return null;
        }

        // Check gas price pattern (frontrunner should pay more)
        if (front.getGasPrice() != null && victim.getGasPrice() != null) {
            BigDecimal gasPriceDiff = front.getGasPrice().subtract(victim.getGasPrice());
            BigDecimal gwei = new BigDecimal("1000000000");
            if (gasPriceDiff.divide(gwei, 0, RoundingMode.DOWN).longValue() < MIN_GAS_PRICE_DIFF_GWEI) {
                return null;
            }
        }

        // Calculate extracted value (simplified)
        BigDecimal extractedValue = calculateExtractedValue(front, victim, back);
        if (extractedValue.compareTo(MIN_EXTRACTED_VALUE) < 0) {
            return null;
        }

        // Calculate USD value
        BigDecimal ethPriceUsd = pythPriceService.getLatestPrice("ETH/USD")
            .map(priceResponse -> priceResponse.getPrice())
            .orElse(new BigDecimal("3200")); // Default ETH price if service unavailable
        BigDecimal extractedValueUsd = extractedValue.multiply(ethPriceUsd).setScale(2, RoundingMode.HALF_UP);

        // Determine severity
        MevAttack.Severity severity = calculateSeverity(extractedValue);

        // Calculate confidence score
        BigDecimal confidenceScore = calculateConfidenceScore(front, victim, back);

        String attackId = UUID.randomUUID().toString();

        MevAttack attack = MevAttack.builder()
            .attackId(attackId)
            .attackType(MevAttack.MevAttackType.SANDWICH)
            .attackerAddress(front.getWalletAddress())
            .victimAddress(victim.getWalletAddress())
            .frontrunTxHash(front.getTransactionHash())
            .victimTxHash(victim.getTransactionHash())
            .backrunTxHash(back.getTransactionHash())
            .extractedValue(extractedValue)
            .extractedValueUsd(extractedValueUsd)
            .blockNumber(front.getBlockNumber())
            .severity(severity)
            .gasPriceFront(front.getGasPrice())
            .gasPriceVictim(victim.getGasPrice())
            .gasPriceBack(back.getGasPrice())
            .targetContract(front.getTargetContract())
            .detectedAt(LocalDateTime.now())
            .isConfirmed(true)
            .confidenceScore(confidenceScore)
            .build();

        // Update MEV bot and victim records
        updateMevBot(front.getWalletAddress(), MevAttack.MevAttackType.SANDWICH, extractedValue, extractedValueUsd);
        updateVictim(victim.getWalletAddress(), MevAttack.MevAttackType.SANDWICH, extractedValue, extractedValueUsd);

        return attack;
    }

    /**
     * Calculate extracted value from sandwich attack
     */
    private BigDecimal calculateExtractedValue(Trade front, Trade victim, Trade back) {
        // Simplified calculation: difference between front and back trade amounts
        // In reality, would need to analyze actual DEX pool state changes
        BigDecimal frontAmount = front.getAmount() != null ? front.getAmount() : BigDecimal.ZERO;
        BigDecimal backAmount = back.getAmount() != null ? back.getAmount() : BigDecimal.ZERO;
        BigDecimal victimAmount = victim.getAmount() != null ? victim.getAmount() : BigDecimal.ZERO;

        // Estimate: attacker profit is typically 0.1-1% of victim's trade
        BigDecimal estimatedProfit = victimAmount.multiply(new BigDecimal("0.005")); // 0.5% of victim trade

        return estimatedProfit.max(new BigDecimal("0.01")); // Minimum 0.01 ETH
    }

    /**
     * Calculate confidence score for MEV detection
     */
    private BigDecimal calculateConfidenceScore(Trade front, Trade victim, Trade back) {
        BigDecimal score = BigDecimal.ZERO;

        // Same attacker for front and back: +40 points
        if (front.getWalletAddress().equalsIgnoreCase(back.getWalletAddress())) {
            score = score.add(new BigDecimal("40"));
        }

        // Gas price pattern: +30 points
        if (front.getGasPrice() != null && victim.getGasPrice() != null &&
            front.getGasPrice().compareTo(victim.getGasPrice()) > 0) {
            score = score.add(new BigDecimal("30"));
        }

        // Close time proximity: +20 points
        long timeDiff = ChronoUnit.SECONDS.between(front.getTimestamp(), back.getTimestamp());
        if (timeDiff < 30) {
            score = score.add(new BigDecimal("20"));
        } else if (timeDiff < 60) {
            score = score.add(new BigDecimal("10"));
        }

        // Same target contract: +10 points
        if (front.getTargetContract() != null && front.getTargetContract().equals(victim.getTargetContract())) {
            score = score.add(new BigDecimal("10"));
        }

        return score;
    }

    /**
     * Calculate severity based on extracted value
     */
    private MevAttack.Severity calculateSeverity(BigDecimal extractedValue) {
        if (extractedValue.compareTo(new BigDecimal("10")) >= 0) {
            return MevAttack.Severity.CRITICAL;
        } else if (extractedValue.compareTo(new BigDecimal("1")) >= 0) {
            return MevAttack.Severity.HIGH;
        } else if (extractedValue.compareTo(new BigDecimal("0.1")) >= 0) {
            return MevAttack.Severity.MEDIUM;
        }
        return MevAttack.Severity.LOW;
    }

    /**
     * Update or create MEV bot record
     */
    @Transactional
    public void updateMevBot(String botAddress, MevAttack.MevAttackType attackType, 
                             BigDecimal extractedValue, BigDecimal extractedValueUsd) {
        MevBot bot = mevBotRepository.findByBotAddress(botAddress)
            .orElse(MevBot.builder()
                .botAddress(botAddress)
                .firstSeenAt(LocalDateTime.now())
                .build());

        bot.incrementAttackType(attackType);
        bot.updateStats(extractedValue);
        bot.setTotalExtractedValueUsd(
            (bot.getTotalExtractedValueUsd() != null ? bot.getTotalExtractedValueUsd() : BigDecimal.ZERO)
                .add(extractedValueUsd)
        );
        bot.setLastSeenAt(LocalDateTime.now());

        // Calculate risk score
        bot.setRiskScore(calculateBotRiskScore(bot));

        mevBotRepository.save(bot);
    }

    /**
     * Update or create victim record
     */
    @Transactional
    public void updateVictim(String victimAddress, MevAttack.MevAttackType attackType,
                             BigDecimal losses, BigDecimal lossesUsd) {
        MevVictim victim = mevVictimRepository.findByVictimAddress(victimAddress)
            .orElse(MevVictim.builder()
                .victimAddress(victimAddress)
                .firstAttackAt(LocalDateTime.now())
                .build());

        victim.incrementAttackType(attackType);
        victim.updateStats(losses);
        victim.setTotalLossesUsd(
            (victim.getTotalLossesUsd() != null ? victim.getTotalLossesUsd() : BigDecimal.ZERO)
                .add(lossesUsd)
        );
        victim.setLastAttackAt(LocalDateTime.now());

        mevVictimRepository.save(victim);
    }

    /**
     * Calculate risk score for MEV bot
     */
    private BigDecimal calculateBotRiskScore(MevBot bot) {
        BigDecimal score = BigDecimal.ZERO;

        // High attack count: up to 40 points
        int attacks = bot.getTotalAttacks();
        score = score.add(BigDecimal.valueOf(Math.min(attacks * 2, 40)));

        // High extracted value: up to 30 points
        BigDecimal extractedEth = bot.getTotalExtractedValue();
        if (extractedEth.compareTo(new BigDecimal("100")) >= 0) {
            score = score.add(new BigDecimal("30"));
        } else if (extractedEth.compareTo(new BigDecimal("10")) >= 0) {
            score = score.add(new BigDecimal("20"));
        } else if (extractedEth.compareTo(new BigDecimal("1")) >= 0) {
            score = score.add(new BigDecimal("10"));
        }

        // Recent activity: up to 20 points
        if (bot.getLastSeenAt() != null) {
            long hoursSinceLastSeen = ChronoUnit.HOURS.between(bot.getLastSeenAt(), LocalDateTime.now());
            if (hoursSinceLastSeen < 24) {
                score = score.add(new BigDecimal("20"));
            } else if (hoursSinceLastSeen < 168) { // 7 days
                score = score.add(new BigDecimal("10"));
            }
        }

        // High avg profit: up to 10 points
        if (bot.getAvgProfitPerAttack().compareTo(new BigDecimal("0.1")) >= 0) {
            score = score.add(new BigDecimal("10"));
        }

        return score.min(new BigDecimal("100"));
    }

    /**
     * Get recent MEV attacks
     */
    public List<MevAttack> getRecentAttacks(int hours) {
        LocalDateTime startTime = LocalDateTime.now().minusHours(hours);
        return mevAttackRepository.findRecentAttacks(startTime);
    }

    /**
     * Get top MEV bots by extracted value
     */
    public List<MevBot> getTopMevBots(int limit) {
        return mevBotRepository.findTop20ByOrderByTotalExtractedValueDesc()
            .stream()
            .limit(limit)
            .collect(Collectors.toList());
    }

    /**
     * Get top victims by losses
     */
    public List<MevVictim> getTopVictims(int limit) {
        return mevVictimRepository.findTop20ByOrderByTotalLossesDesc()
            .stream()
            .limit(limit)
            .collect(Collectors.toList());
    }

    /**
     * Get MEV statistics
     */
    public Map<String, Object> getMevStatistics() {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalAttacks", mevAttackRepository.count());
        stats.put("totalSandwichAttacks", mevAttackRepository.countByAttackType(MevAttack.MevAttackType.SANDWICH));
        stats.put("totalFrontrunAttacks", mevAttackRepository.countByAttackType(MevAttack.MevAttackType.FRONTRUN));
        stats.put("totalExtractedUsd", mevAttackRepository.getTotalExtractedValueUsd());
        stats.put("totalMevBots", mevBotRepository.count());
        stats.put("blockedBots", mevBotRepository.countBlockedBots());
        stats.put("totalVictims", mevVictimRepository.count());
        stats.put("highRiskVictims", mevVictimRepository.countHighRiskVictims());
        stats.put("totalVictimLossesUsd", mevVictimRepository.getTotalLossesAllVictims());
        
        List<MevAttack> criticalAttacks = mevAttackRepository.findCriticalAttacks();
        stats.put("criticalAttacks", criticalAttacks.size());

        return stats;
    }

    /**
     * Check if address is known MEV bot
     */
    public boolean isMevBot(String address) {
        return mevBotRepository.findByBotAddress(address).isPresent();
    }

    /**
     * Check if address is blocked MEV bot
     */
    public boolean isBlockedMevBot(String address) {
        return mevBotRepository.findByBotAddress(address)
            .map(MevBot::getIsBlocked)
            .orElse(false);
    }
}
