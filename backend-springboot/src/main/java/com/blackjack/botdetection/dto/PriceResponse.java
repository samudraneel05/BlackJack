package com.blackjack.botdetection.dto;

import java.math.BigDecimal;
import java.time.Instant;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for price feed data
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PriceResponse {
    private String symbol;
    private String priceId;
    private BigDecimal price;
    private BigDecimal confidence;
    private Integer expo;
    private Instant publishTime;
    private String formattedPrice;
}
