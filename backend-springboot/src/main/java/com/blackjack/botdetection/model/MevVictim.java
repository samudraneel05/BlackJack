package com.blackjack.botdetection.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity representing a victim of MEV attacks
 */
@Entity
@Table(name = "mev_victims", indexes = {
    @Index(name = "idx_victim_address", columnList = "victim_address", unique = true),
    @Index(name = "idx_total_losses", columnList = "total_losses"),
    @Index(name = "idx_last_attack", columnList = "last_attack_at")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MevVictim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "victim_address", unique = true, nullable = false)
    private String victimAddress;

    @Column(name = "total_losses", precision = 38, scale = 18)
    @Builder.Default
    private BigDecimal totalLosses = BigDecimal.ZERO;

    @Column(name = "total_losses_usd", precision = 18, scale = 2)
    @Builder.Default
    private BigDecimal totalLossesUsd = BigDecimal.ZERO;

    @Column(name = "attack_count", nullable = false)
    @Builder.Default
    private Integer attackCount = 0;

    @Column(name = "sandwich_count")
    @Builder.Default
    private Integer sandwichCount = 0;

    @Column(name = "frontrun_count")
    @Builder.Default
    private Integer frontrunCount = 0;

    @Column(name = "first_attack_at", nullable = false)
    private LocalDateTime firstAttackAt;

    @Column(name = "last_attack_at", nullable = false)
    private LocalDateTime lastAttackAt;

    @Column(name = "avg_loss_per_attack", precision = 38, scale = 18)
    @Builder.Default
    private BigDecimal avgLossPerAttack = BigDecimal.ZERO;

    @Column(name = "is_high_risk", nullable = false)
    @Builder.Default
    private Boolean isHighRisk = false;

    public void incrementAttackType(MevAttack.MevAttackType attackType) {
        this.attackCount++;
        switch (attackType) {
            case SANDWICH -> this.sandwichCount++;
            case FRONTRUN -> this.frontrunCount++;
            default -> {}
        }
    }

    public void updateStats(BigDecimal losses) {
        this.totalLosses = this.totalLosses.add(losses);
        if (this.attackCount > 0) {
            this.avgLossPerAttack = this.totalLosses.divide(
                BigDecimal.valueOf(this.attackCount), 18, java.math.RoundingMode.HALF_UP
            );
        }
        // Mark as high risk if losses > 1 ETH or attacked > 10 times
        this.isHighRisk = this.totalLosses.compareTo(new BigDecimal("1")) > 0 || this.attackCount > 10;
    }
}
