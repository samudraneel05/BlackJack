package com.blackjack.botdetection.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entity representing Pyth Network price feeds
 */
@Entity
@Table(name = "price_feeds", indexes = {
    @Index(name = "idx_price_symbol", columnList = "symbol"),
    @Index(name = "idx_price_publish_time", columnList = "publish_time")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PriceFeed {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "symbol", nullable = false, length = 20)
    private String symbol;  // e.g., "ETH/USD"

    @Column(name = "price_id", nullable = false, length = 66)
    private String priceId;  // Pyth price feed ID

    @Column(name = "price", nullable = false, precision = 30, scale = 8)
    private BigDecimal price;

    @Column(name = "confidence", precision = 30, scale = 8)
    private BigDecimal confidence;

    @Column(name = "expo")
    private Integer expo;  // Price exponent

    @Column(name = "publish_time", nullable = false)
    private Instant publishTime;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
