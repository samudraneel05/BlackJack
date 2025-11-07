package com.blackjack.botdetection.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Internal DTO for bot detection analysis results
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BotAnalysisResult {
    private Integer score;
    private List<String> signals;
    private Double avgReactionTime;
    private Double tradingPatternConsistency;
    private Boolean hasPrecisionTrading;
    private Boolean has24x7Activity;
    private Boolean hasMultiPoolActivity;
    private BigDecimal liquidityProvided;
    private String botType;
    private Integer uniqueHoursTraded;
}
