package com.blackjack.botdetection.service;

import com.blackjack.botdetection.model.MevBot;
import com.blackjack.botdetection.repository.MevBotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Service for MEV defense mechanisms
 * Includes auto-blocking, Flashbots integration, and dynamic slippage protection
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class MevDefenseService {

    private final MevBotRepository mevBotRepository;
    private final RestTemplate restTemplate;

    @Value("${mev-defense.auto-block-threshold:90}")
    private int AUTO_BLOCK_THRESHOLD;

    @Value("${mev-defense.flashbots-rpc-url:https://rpc.flashbots.net}")
    private String FLASHBOTS_RPC_URL;

    @Value("${mev-defense.enable-auto-blocking:true}")
    private boolean AUTO_BLOCKING_ENABLED;

    // Defense status
    private boolean defenseSystemEnabled = true;
    private Map<String, LocalDateTime> blockedBotsCache = new HashMap<>();

    /**
     * Analyze transaction for MEV risk before submission
     */
    public Map<String, Object> analyzeMevRisk(String walletAddress, BigDecimal transactionValue, 
                                               BigDecimal gasPrice, String targetContract) {
        log.info("🛡️ Analyzing MEV risk for wallet: {}", walletAddress);

        Map<String, Object> analysis = new HashMap<>();
        int riskScore = 0;
        List<String> riskFactors = new ArrayList<>();

        // Check if address is known MEV bot
        Optional<MevBot> mevBot = mevBotRepository.findByBotAddress(walletAddress);
        if (mevBot.isPresent()) {
            riskScore += 40;
            riskFactors.add("Known MEV bot address");
            analysis.put("isMevBot", true);
        } else {
            analysis.put("isMevBot", false);
        }

        // Check high gas price (potential frontrun)
        if (gasPrice != null && gasPrice.compareTo(new BigDecimal("50000000000")) > 0) { // > 50 Gwei
            riskScore += 20;
            riskFactors.add("Unusually high gas price");
        }

        // Check large transaction value (attractive target for sandwich)
        if (transactionValue != null && transactionValue.compareTo(new BigDecimal("1")) > 0) {
            riskScore += 15;
            riskFactors.add("Large transaction value - attractive MEV target");
        }

        // Check if targeting popular DEX contracts (higher MEV risk)
        if (isPopularDexContract(targetContract)) {
            riskScore += 10;
            riskFactors.add("Targeting popular DEX - high MEV activity");
        }

        // Determine risk level
        String riskLevel;
        if (riskScore >= 70) {
            riskLevel = "CRITICAL";
        } else if (riskScore >= 50) {
            riskLevel = "HIGH";
        } else if (riskScore >= 30) {
            riskLevel = "MEDIUM";
        } else {
            riskLevel = "LOW";
        }

        analysis.put("riskScore", riskScore);
        analysis.put("riskLevel", riskLevel);
        analysis.put("riskFactors", riskFactors);
        analysis.put("recommendedAction", getRecommendedAction(riskLevel));
        analysis.put("recommendedSlippage", calculateRecommendedSlippage(riskScore));
        analysis.put("shouldUseFlashbots", riskScore >= 50);

        return analysis;
    }

    /**
     * Calculate recommended slippage tolerance based on MEV risk
     */
    public BigDecimal calculateRecommendedSlippage(int riskScore) {
        // Base slippage: 0.5%
        BigDecimal baseSlippage = new BigDecimal("0.5");

        // Increase slippage by 0.1% for every 10 risk points above 30
        if (riskScore > 30) {
            int additionalRisk = riskScore - 30;
            BigDecimal additionalSlippage = new BigDecimal(additionalRisk / 10 * 0.1);
            baseSlippage = baseSlippage.add(additionalSlippage);
        }

        // Cap at 5% slippage
        return baseSlippage.min(new BigDecimal("5.0")).setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Route transaction through Flashbots Protect RPC
     */
    public Map<String, Object> routeViaFlashbots(String rawTransaction) {
        log.info("🔒 Routing transaction via Flashbots Protect RPC");

        Map<String, Object> result = new HashMap<>();

        try {
            // Prepare Flashbots RPC request
            Map<String, Object> rpcRequest = new HashMap<>();
            rpcRequest.put("jsonrpc", "2.0");
            rpcRequest.put("method", "eth_sendRawTransaction");
            rpcRequest.put("params", new String[]{rawTransaction});
            rpcRequest.put("id", 1);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(rpcRequest, headers);

            // Send to Flashbots
            ResponseEntity<Map> response = restTemplate.exchange(
                FLASHBOTS_RPC_URL,
                HttpMethod.POST,
                request,
                Map.class
            );

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                result.put("success", true);
                result.put("txHash", response.getBody().get("result"));
                result.put("method", "flashbots");
                result.put("protected", true);
                log.info("✅ Transaction successfully routed via Flashbots");
            } else {
                throw new Exception("Flashbots returned error");
            }

        } catch (Exception e) {
            log.error("❌ Flashbots routing failed: {}", e.getMessage());
            result.put("success", false);
            result.put("error", e.getMessage());
            result.put("fallbackRequired", true);
        }

        return result;
    }

    /**
     * Auto-block MEV bot if risk score exceeds threshold
     */
    @Transactional
    public void autoBlockIfNeeded(String botAddress, int riskScore) {
        if (!AUTO_BLOCKING_ENABLED) {
            return;
        }

        if (riskScore >= AUTO_BLOCK_THRESHOLD) {
            Optional<MevBot> botOpt = mevBotRepository.findByBotAddress(botAddress);
            
            if (botOpt.isPresent()) {
                MevBot bot = botOpt.get();
                if (!bot.getIsBlocked()) {
                    bot.setIsBlocked(true);
                    bot.setBlockedAt(LocalDateTime.now());
                    mevBotRepository.save(bot);
                    blockedBotsCache.put(botAddress, LocalDateTime.now());
                    log.warn("🚫 AUTO-BLOCKED MEV bot: {} (Risk Score: {})", botAddress, riskScore);
                }
            }
        }
    }

    /**
     * Manually block a MEV bot
     */
    @Transactional
    public boolean blockMevBot(String botAddress, String reason) {
        log.info("🚫 Manually blocking MEV bot: {}", botAddress);

        Optional<MevBot> botOpt = mevBotRepository.findByBotAddress(botAddress);
        
        if (botOpt.isPresent()) {
            MevBot bot = botOpt.get();
            bot.setIsBlocked(true);
            bot.setBlockedAt(LocalDateTime.now());
            mevBotRepository.save(bot);
            blockedBotsCache.put(botAddress, LocalDateTime.now());
            log.info("✅ MEV bot blocked: {} - Reason: {}", botAddress, reason);
            return true;
        }

        return false;
    }

    /**
     * Unblock a MEV bot
     */
    @Transactional
    public boolean unblockMevBot(String botAddress) {
        log.info("🔓 Unblocking MEV bot: {}", botAddress);

        Optional<MevBot> botOpt = mevBotRepository.findByBotAddress(botAddress);
        
        if (botOpt.isPresent()) {
            MevBot bot = botOpt.get();
            bot.setIsBlocked(false);
            mevBotRepository.save(bot);
            blockedBotsCache.remove(botAddress);
            log.info("✅ MEV bot unblocked: {}", botAddress);
            return true;
        }

        return false;
    }

    /**
     * Check if address should be blocked
     */
    public boolean shouldBlock(String address) {
        // Check cache first
        if (blockedBotsCache.containsKey(address)) {
            return true;
        }

        // Check database
        return mevBotRepository.findByBotAddress(address)
            .map(MevBot::getIsBlocked)
            .orElse(false);
    }

    /**
     * Get defense system status
     */
    public Map<String, Object> getDefenseStatus() {
        Map<String, Object> status = new HashMap<>();
        
        status.put("enabled", defenseSystemEnabled);
        status.put("autoBlockingEnabled", AUTO_BLOCKING_ENABLED);
        status.put("autoBlockThreshold", AUTO_BLOCK_THRESHOLD);
        status.put("flashbotsRpcUrl", FLASHBOTS_RPC_URL);
        status.put("totalBlockedBots", mevBotRepository.countBlockedBots());
        status.put("cachedBlockedBots", blockedBotsCache.size());
        
        return status;
    }

    /**
     * Enable/disable defense system
     */
    public void setDefenseSystemEnabled(boolean enabled) {
        this.defenseSystemEnabled = enabled;
        log.info("🛡️ MEV Defense System: {}", enabled ? "ENABLED" : "DISABLED");
    }

    /**
     * Get recommended action based on risk level
     */
    private String getRecommendedAction(String riskLevel) {
        return switch (riskLevel) {
            case "CRITICAL" -> "BLOCK TRANSACTION - Use Flashbots or wait for lower network activity";
            case "HIGH" -> "Use Flashbots Protect RPC and increase slippage tolerance";
            case "MEDIUM" -> "Consider using private RPC or increasing slippage slightly";
            case "LOW" -> "Proceed normally with standard slippage";
            default -> "Unknown risk level";
        };
    }

    /**
     * Check if contract is popular DEX (higher MEV risk)
     */
    private boolean isPopularDexContract(String contractAddress) {
        if (contractAddress == null) return false;

        // Popular DEX router addresses (Uniswap, Sushiswap, etc.)
        Set<String> popularDexes = Set.of(
            "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D", // Uniswap V2
            "0xE592427A0AEce92De3Edee1F18E0157C05861564", // Uniswap V3
            "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F"  // Sushiswap
        );

        return popularDexes.contains(contractAddress.toLowerCase());
    }

    /**
     * Get MEV protection recommendations for a transaction
     */
    public Map<String, Object> getProtectionRecommendations(BigDecimal transactionValue, String targetContract) {
        Map<String, Object> recommendations = new HashMap<>();

        boolean useFlashbots = false;
        boolean increaseSlippage = false;
        boolean waitForLowActivity = false;

        // Large transactions should use Flashbots
        if (transactionValue != null && transactionValue.compareTo(new BigDecimal("5")) > 0) {
            useFlashbots = true;
            recommendations.put("reason", "Large transaction value (>5 ETH)");
        }

        // DEX interactions should have higher slippage
        if (isPopularDexContract(targetContract)) {
            increaseSlippage = true;
            recommendations.put("dexRisk", "High MEV activity on this DEX");
        }

        recommendations.put("useFlashbots", useFlashbots);
        recommendations.put("increaseSlippage", increaseSlippage);
        recommendations.put("waitForLowActivity", waitForLowActivity);
        recommendations.put("recommendedSlippage", increaseSlippage ? "1.5-3%" : "0.5-1%");

        return recommendations;
    }
}
