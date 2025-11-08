package com.blackjack.botdetection.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * DTO for ML API detection request
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MLDetectionRequest {

    private TradeData tradeData;
    private List<UserTrade> userTrades;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TradeData {
        private String user;
        private BigDecimal amount;
        private Long reactionTime;
        private Long timestamp;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserTrade {
        private String user;
        private BigDecimal amount;
        private Long timestamp;
    }
}
