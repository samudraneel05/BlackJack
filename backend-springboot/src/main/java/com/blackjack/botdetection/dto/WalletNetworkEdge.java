package com.blackjack.botdetection.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO representing an edge/link in the wallet trading network graph
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalletNetworkEdge {
    
    private String source; // source wallet address
    private String target; // target wallet address
    private Integer tradeCount; // number of trades between them
    private String strength; // weak, medium, strong based on trade frequency
    private Double totalVolume; // total transaction volume
}
