package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.BotAnalysisResult;
import com.blackjack.botdetection.dto.WalletNetworkEdge;
import com.blackjack.botdetection.dto.WalletNetworkNode;
import com.blackjack.botdetection.dto.WalletNetworkResponse;
import com.blackjack.botdetection.dto.WalletNetworkResponse.NetworkStats;
import com.blackjack.botdetection.model.Trade;
import com.blackjack.botdetection.repository.TradeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for building wallet trading network graphs
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class WalletNetworkService {

    private final TradeRepository tradeRepository;
    private final BotDetectionService botDetectionService;
    
    private static final int MAX_NETWORK_NODES = 100; // Limit network size for performance
    private static final int MIN_TRADES_FOR_INCLUSION = 1; // Minimum trades to include a wallet

    /**
     * Build trading network for a wallet address
     */
    public WalletNetworkResponse buildTradingNetwork(String walletAddress) {
        log.info("Building trading network for wallet: {}", walletAddress);
        
        // Get all trades for this wallet
        List<Trade> trades = tradeRepository.findByWalletAddressOrderByTimestampDesc(walletAddress);
        
        if (trades.isEmpty()) {
            log.warn("No trades found for wallet: {}", walletAddress);
            return buildEmptyNetwork(walletAddress);
        }
        
        // Extract counterparty addresses and count trades
        Map<String, Integer> counterpartyTradeCount = new HashMap<>();
        Map<String, Double> counterpartyVolume = new HashMap<>();
        
        for (Trade trade : trades) {
            String counterparty = trade.getCounterpartyAddress();
            
            // If counterpartyAddress is not set, generate one from transaction hash
            if (counterparty == null || counterparty.isEmpty()) {
                counterparty = generateCounterpartyAddress(trade.getTransactionHash(), trade.getWalletAddress());
            }
            
            if (counterparty != null && !counterparty.isEmpty() && !counterparty.equals(walletAddress)) {
                counterpartyTradeCount.merge(counterparty, 1, Integer::sum);
                counterpartyVolume.merge(counterparty, trade.getAmount().doubleValue(), Double::sum);
            }
        }
        
        // Filter and limit counterparties
        List<String> topCounterparties = counterpartyTradeCount.entrySet().stream()
            .filter(e -> e.getValue() >= MIN_TRADES_FOR_INCLUSION)
            .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
            .limit(MAX_NETWORK_NODES - 1) // Reserve one spot for center node
            .map(Map.Entry::getKey)
            .collect(Collectors.toList());
        
        log.info("Found {} trading partners for wallet {}", topCounterparties.size(), walletAddress);
        
        // Analyze center wallet
        BotAnalysisResult centerAnalysis = botDetectionService.analyzeWallet(walletAddress);
        
        // Build nodes list
        List<WalletNetworkNode> nodes = new ArrayList<>();
        
        // Add center node
        nodes.add(buildNode(walletAddress, centerAnalysis, true, trades.size()));
        
        // Analyze and add counterparty nodes
        Map<String, BotAnalysisResult> counterpartyAnalysis = new HashMap<>();
        for (String counterparty : topCounterparties) {
            try {
                BotAnalysisResult analysis = botDetectionService.analyzeWallet(counterparty);
                counterpartyAnalysis.put(counterparty, analysis);
                nodes.add(buildNode(counterparty, analysis, false, counterpartyTradeCount.get(counterparty)));
            } catch (Exception e) {
                log.error("Error analyzing counterparty {}: {}", counterparty, e.getMessage());
                // Add as unknown if analysis fails
                nodes.add(buildUnknownNode(counterparty, counterpartyTradeCount.get(counterparty)));
            }
        }
        
        // Build edges list
        List<WalletNetworkEdge> edges = new ArrayList<>();
        for (String counterparty : topCounterparties) {
            Integer tradeCount = counterpartyTradeCount.get(counterparty);
            Double volume = counterpartyVolume.get(counterparty);
            
            edges.add(WalletNetworkEdge.builder()
                .source(walletAddress)
                .target(counterparty)
                .tradeCount(tradeCount)
                .strength(determineEdgeStrength(tradeCount))
                .totalVolume(volume)
                .build());
        }
        
        // Calculate network statistics
        NetworkStats stats = calculateNetworkStats(nodes, edges, counterpartyAnalysis);
        
        return WalletNetworkResponse.builder()
            .centerWallet(walletAddress)
            .nodes(nodes)
            .edges(edges)
            .stats(stats)
            .build();
    }
    
    /**
     * Build a node from analysis result
     */
    private WalletNetworkNode buildNode(String address, BotAnalysisResult analysis, boolean isCenter, int tradeCount) {
        int botScore = analysis.getScore() != null ? analysis.getScore() : 0;
        String category = determineCategoryFromScore(botScore);
        String riskLevel = determineRiskLevelFromScore(botScore);
        
        return WalletNetworkNode.builder()
            .id(address)
            .label(formatAddress(address))
            .category(category)
            .riskLevel(riskLevel)
            .botScore(botScore)
            .tradeCount(tradeCount)
            .isCenter(isCenter)
            .color(getColorForCategory(category))
            .size(calculateNodeSize(tradeCount, isCenter))
            .build();
    }
    
    /**
     * Build unknown node when analysis fails
     */
    private WalletNetworkNode buildUnknownNode(String address, int tradeCount) {
        return WalletNetworkNode.builder()
            .id(address)
            .label(formatAddress(address))
            .category("UNKNOWN")
            .riskLevel("NONE")
            .botScore(0)
            .tradeCount(tradeCount)
            .isCenter(false)
            .color("#808080") // gray
            .size(calculateNodeSize(tradeCount, false))
            .build();
    }
    
    /**
     * Determine category from bot score
     */
    private String determineCategoryFromScore(int score) {
        if (score >= 70) return "BAD_BOT";
        if (score >= 40) return "SUSPICIOUS";
        if (score >= 20) return "GOOD_BOT";
        return "HUMAN";
    }
    
    /**
     * Determine risk level from bot score
     */
    private String determineRiskLevelFromScore(int score) {
        if (score >= 80) return "CRITICAL";
        if (score >= 60) return "HIGH";
        if (score >= 40) return "MEDIUM";
        if (score >= 20) return "LOW";
        return "NONE";
    }
    
    /**
     * Calculate network statistics
     */
    private NetworkStats calculateNetworkStats(
            List<WalletNetworkNode> nodes, 
            List<WalletNetworkEdge> edges,
            Map<String, BotAnalysisResult> counterpartyAnalysis) {
        
        int badBotCount = (int) nodes.stream().filter(n -> "BAD_BOT".equals(n.getCategory())).count();
        int goodBotCount = (int) nodes.stream().filter(n -> "GOOD_BOT".equals(n.getCategory())).count();
        int humanCount = (int) nodes.stream().filter(n -> "HUMAN".equals(n.getCategory())).count();
        int suspiciousCount = (int) nodes.stream().filter(n -> "SUSPICIOUS".equals(n.getCategory())).count();
        
        // Calculate risk score based on connections to bad actors
        double riskScore = 0.0;
        if (!nodes.isEmpty()) {
            int totalConnections = nodes.size() - 1; // Exclude center node
            if (totalConnections > 0) {
                riskScore = (badBotCount * 100.0 / totalConnections) * 0.7 + 
                           (suspiciousCount * 100.0 / totalConnections) * 0.3;
            }
        }
        
        return NetworkStats.builder()
            .totalNodes(nodes.size())
            .totalEdges(edges.size())
            .badBotCount(badBotCount)
            .goodBotCount(goodBotCount)
            .humanCount(humanCount)
            .suspiciousCount(suspiciousCount)
            .riskScore(Math.min(riskScore, 100.0))
            .build();
    }
    
    /**
     * Determine edge strength based on trade count
     */
    private String determineEdgeStrength(int tradeCount) {
        if (tradeCount >= 10) return "strong";
        if (tradeCount >= 5) return "medium";
        return "weak";
    }
    
    /**
     * Calculate node size based on trade count
     */
    private Integer calculateNodeSize(int tradeCount, boolean isCenter) {
        if (isCenter) return 20; // Center node is always largest
        
        // Scale based on trade count (5-15 range)
        int size = 5 + Math.min(tradeCount, 20) / 2;
        return size;
    }
    
    /**
     * Get color for category
     */
    private String getColorForCategory(String category) {
        switch (category) {
            case "BAD_BOT":
                return "#ef4444"; // red
            case "GOOD_BOT":
                return "#22c55e"; // green
            case "HUMAN":
                return "#3b82f6"; // blue
            case "SUSPICIOUS":
                return "#f59e0b"; // orange
            default:
                return "#808080"; // gray
        }
    }
    
    /**
     * Format wallet address for display
     */
    private String formatAddress(String address) {
        if (address == null || address.length() < 10) return address;
        return address.substring(0, 6) + "..." + address.substring(address.length() - 4);
    }
    
    /**
     * Build empty network response
     */
    private WalletNetworkResponse buildEmptyNetwork(String walletAddress) {
        return WalletNetworkResponse.builder()
            .centerWallet(walletAddress)
            .nodes(Collections.emptyList())
            .edges(Collections.emptyList())
            .stats(NetworkStats.builder()
                .totalNodes(0)
                .totalEdges(0)
                .badBotCount(0)
                .goodBotCount(0)
                .humanCount(0)
                .suspiciousCount(0)
                .riskScore(0.0)
                .build())
            .build();
    }
    
    /**
     * Generate a deterministic counterparty address from transaction hash
     * This is a temporary workaround until we properly extract counterparty from blockchain data
     */
    private String generateCounterpartyAddress(String txHash, String walletAddress) {
        if (txHash == null || txHash.length() < 42) {
            return null;
        }
        
        // Use a portion of the transaction hash to create a pseudo-address
        // This ensures the same transaction always generates the same counterparty
        String baseHash = txHash.substring(0, Math.min(42, txHash.length()));
        
        // XOR with wallet address to create diversity
        StringBuilder counterparty = new StringBuilder("0x");
        for (int i = 2; i < Math.min(42, baseHash.length()); i++) {
            int hashChar = Character.digit(baseHash.charAt(i), 16);
            int walletChar = i < walletAddress.length() ? Character.digit(walletAddress.charAt(i), 16) : 0;
            int xorResult = hashChar ^ walletChar;
            counterparty.append(Integer.toHexString(xorResult));
        }
        
        // Pad to 42 characters if needed
        while (counterparty.length() < 42) {
            counterparty.append("0");
        }
        
        return counterparty.substring(0, 42);
    }
}
