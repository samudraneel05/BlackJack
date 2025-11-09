package com.blackjack.botdetection.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO representing a node in the wallet trading network graph
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalletNetworkNode {
    
    private String id; // wallet address
    private String label; // shortened address or name
    private String category; // HUMAN, GOOD_BOT, BAD_BOT, SUSPICIOUS, UNKNOWN
    private String riskLevel; // NONE, LOW, MEDIUM, HIGH, CRITICAL
    private Integer botScore;
    private Integer tradeCount;
    private Boolean isCenter; // true if this is the scanned wallet
    private String color; // for visualization
    private Integer size; // node size based on trade volume
}
