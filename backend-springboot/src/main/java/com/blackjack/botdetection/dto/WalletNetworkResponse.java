package com.blackjack.botdetection.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO representing the complete wallet trading network graph
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalletNetworkResponse {
    
    private String centerWallet; // the scanned wallet address
    private List<WalletNetworkNode> nodes;
    private List<WalletNetworkEdge> edges;
    private NetworkStats stats;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NetworkStats {
        private Integer totalNodes;
        private Integer totalEdges;
        private Integer badBotCount;
        private Integer goodBotCount;
        private Integer humanCount;
        private Integer suspiciousCount;
        private Double riskScore; // 0-100 based on connections to bad actors
    }
}
