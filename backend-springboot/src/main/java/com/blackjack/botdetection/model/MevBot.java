package com.blackjack.botdetection.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity representing a detected MEV bot
 */
@Entity
@Table(name = "mev_bots", indexes = {
    @Index(name = "idx_bot_address", columnList = "bot_address", unique = true),
    @Index(name = "idx_total_extracted", columnList = "total_extracted_value"),
    @Index(name = "idx_is_blocked", columnList = "is_blocked")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MevBot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bot_address", unique = true, nullable = false)
    private String botAddress;

    @Column(name = "total_attacks", nullable = false)
    @Builder.Default
    private Integer totalAttacks = 0;

    @Column(name = "total_extracted_value", precision = 38, scale = 18)
    @Builder.Default
    private BigDecimal totalExtractedValue = BigDecimal.ZERO;

    @Column(name = "total_extracted_value_usd", precision = 18, scale = 2)
    @Builder.Default
    private BigDecimal totalExtractedValueUsd = BigDecimal.ZERO;

    @Column(name = "sandwich_attacks")
    @Builder.Default
    private Integer sandwichAttacks = 0;

    @Column(name = "frontrun_attacks")
    @Builder.Default
    private Integer frontrunAttacks = 0;

    @Column(name = "backrun_attacks")
    @Builder.Default
    private Integer backrunAttacks = 0;

    @Column(name = "arbitrage_attacks")
    @Builder.Default
    private Integer arbitrageAttacks = 0;

    @Column(name = "liquidation_attacks")
    @Builder.Default
    private Integer liquidationAttacks = 0;

    @Column(name = "is_blocked", nullable = false)
    @Builder.Default
    private Boolean isBlocked = false;

    @Column(name = "blocked_at")
    private LocalDateTime blockedAt;

    @Column(name = "first_seen_at", nullable = false)
    private LocalDateTime firstSeenAt;

    @Column(name = "last_seen_at", nullable = false)
    private LocalDateTime lastSeenAt;

    @Column(name = "avg_profit_per_attack", precision = 38, scale = 18)
    @Builder.Default
    private BigDecimal avgProfitPerAttack = BigDecimal.ZERO;

    @Column(name = "success_rate", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal successRate = BigDecimal.ZERO;

    @Column(name = "risk_score", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal riskScore = BigDecimal.ZERO;

    public void incrementAttackType(MevAttack.MevAttackType attackType) {
        this.totalAttacks++;
        switch (attackType) {
            case SANDWICH -> this.sandwichAttacks++;
            case FRONTRUN -> this.frontrunAttacks++;
            case BACKRUN -> this.backrunAttacks++;
            case ARBITRAGE -> this.arbitrageAttacks++;
            case LIQUIDATION -> this.liquidationAttacks++;
        }
    }

    public void updateStats(BigDecimal extractedValue) {
        this.totalExtractedValue = this.totalExtractedValue.add(extractedValue);
        if (this.totalAttacks > 0) {
            this.avgProfitPerAttack = this.totalExtractedValue.divide(
                BigDecimal.valueOf(this.totalAttacks), 18, java.math.RoundingMode.HALF_UP
            );
        }
    }
}
