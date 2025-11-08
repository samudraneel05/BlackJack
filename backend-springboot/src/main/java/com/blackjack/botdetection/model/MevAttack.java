package com.blackjack.botdetection.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity representing a detected MEV attack
 */
@Entity
@Table(name = "mev_attacks", indexes = {
    @Index(name = "idx_attacker", columnList = "attacker_address"),
    @Index(name = "idx_victim", columnList = "victim_address"),
    @Index(name = "idx_block", columnList = "block_number"),
    @Index(name = "idx_detected_at", columnList = "detected_at")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MevAttack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "attack_id", unique = true, nullable = false)
    private String attackId;

    @Column(name = "attack_type", nullable = false)
    @Enumerated(EnumType.STRING)
    private MevAttackType attackType;

    @Column(name = "attacker_address", nullable = false)
    private String attackerAddress;

    @Column(name = "victim_address", nullable = false)
    private String victimAddress;

    @Column(name = "frontrun_tx_hash")
    private String frontrunTxHash;

    @Column(name = "victim_tx_hash")
    private String victimTxHash;

    @Column(name = "backrun_tx_hash")
    private String backrunTxHash;

    @Column(name = "extracted_value", precision = 38, scale = 18)
    private BigDecimal extractedValue;

    @Column(name = "extracted_value_usd", precision = 18, scale = 2)
    private BigDecimal extractedValueUsd;

    @Column(name = "block_number")
    private Long blockNumber;

    @Column(name = "severity", nullable = false)
    @Enumerated(EnumType.STRING)
    private Severity severity;

    @Column(name = "gas_price_front", precision = 38, scale = 0)
    private BigDecimal gasPriceFront;

    @Column(name = "gas_price_victim", precision = 38, scale = 0)
    private BigDecimal gasPriceVictim;

    @Column(name = "gas_price_back", precision = 38, scale = 0)
    private BigDecimal gasPriceBack;

    @Column(name = "target_contract")
    private String targetContract;

    @Column(name = "detected_at", nullable = false)
    private LocalDateTime detectedAt;

    @Column(name = "is_confirmed")
    @Builder.Default
    private Boolean isConfirmed = false;

    @Column(name = "confidence_score", precision = 5, scale = 2)
    private BigDecimal confidenceScore;

    public enum MevAttackType {
        SANDWICH,
        FRONTRUN,
        BACKRUN,
        LIQUIDATION,
        ARBITRAGE
    }

    public enum Severity {
        LOW,
        MEDIUM,
        HIGH,
        CRITICAL
    }
}
