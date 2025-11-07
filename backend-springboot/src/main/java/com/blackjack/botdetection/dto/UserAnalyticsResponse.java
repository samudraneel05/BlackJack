package com.blackjack.botdetection.dto;

import java.time.LocalDateTime;

import com.blackjack.botdetection.model.DetectedBot.BotCategory;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for user analytics
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAnalyticsResponse {
    private String walletAddress;
    private Integer totalTrades;
    private Integer botScore;
    private BotCategory category;
    private Boolean isFlagged;
    private Double avgInterval;
    private Integer uniqueHoursTraded;
    private LocalDateTime firstTrade;
    private LocalDateTime lastTrade;
    private LocalDateTime lastAnalyzed;
}
