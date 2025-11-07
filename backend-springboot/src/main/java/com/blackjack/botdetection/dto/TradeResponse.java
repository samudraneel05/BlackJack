package com.blackjack.botdetection.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for trade data
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TradeResponse {
    private Long id;
    private String walletAddress;
    private String transactionHash;
    private Long blockNumber;
    private BigDecimal amount;
    private String tokenIn;
    private String tokenOut;
    private LocalDateTime timestamp;
    private BigDecimal gasPrice;
    private Long gasUsed;
}
