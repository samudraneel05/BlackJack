package com.blackjack.botdetection.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.blackjack.botdetection.model.DetectedBot.BotCategory;
import com.blackjack.botdetection.model.DetectedBot.RiskLevel;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for bot detection status
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BotStatusResponse {
    private String walletAddress;
    private Boolean isBot;
    private Integer botScore;
    private BotCategory category;
    private String botType;
    private RiskLevel riskLevel;
    private String reason;
    private List<String> signals;
    private BigDecimal liquidityProvided;
    private Boolean isFlagged;
    private Boolean flaggedOnChain;
    private LocalDateTime detectedAt;
    private Integer tradeCount;
}
