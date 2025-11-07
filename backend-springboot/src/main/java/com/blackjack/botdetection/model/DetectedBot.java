package com.blackjack.botdetection.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entity representing detected bots (both good and bad)
 */
@Entity
@Table(name = "detected_bots", indexes = {
    @Index(name = "idx_wallet_address", columnList = "wallet_address"),
    @Index(name = "idx_category", columnList = "category"),
    @Index(name = "idx_detected_at", columnList = "detected_at")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DetectedBot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "wallet_address", nullable = false, length = 42)
    private String walletAddress;

    @Column(name = "bot_score", nullable = false)
    private Integer botScore;

    @Column(name = "category", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private BotCategory category;  // GOOD_BOT, BAD_BOT, SUSPICIOUS, HUMAN

    @Column(name = "bot_type", length = 50)
    private String botType;  // Market Maker, Arbitrage Bot, Unknown

    @Column(name = "risk_level", length = 20)
    @Enumerated(EnumType.STRING)
    private RiskLevel riskLevel;  // CRITICAL, HIGH, MEDIUM, LOW

    @Column(name = "liquidity_provided", precision = 20, scale = 8)
    private BigDecimal liquidityProvided;

    @Column(name = "signals", columnDefinition = "TEXT")
    private String signals;  // JSON array of detection signals

    @Column(name = "is_flagged", nullable = false)
    @Builder.Default
    private Boolean isFlagged = false;

    @Column(name = "flagged_on_chain", nullable = false)
    @Builder.Default
    private Boolean flaggedOnChain = false;

    @Column(name = "transaction_hash", length = 66)
    private String transactionHash;

    @Column(name = "detected_at", nullable = false)
    private LocalDateTime detectedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (detectedAt == null) {
            detectedAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Enums
    public enum BotCategory {
        GOOD_BOT,
        BAD_BOT,
        SUSPICIOUS,
        HUMAN
    }

    public enum RiskLevel {
        CRITICAL,
        HIGH,
        MEDIUM,
        LOW,
        NONE
    }
}
