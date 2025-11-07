package com.blackjack.botdetection.model;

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
 * Entity representing user trading analytics
 */
@Entity
@Table(name = "user_analytics", indexes = {
    @Index(name = "idx_user_wallet", columnList = "wallet_address", unique = true),
    @Index(name = "idx_user_category", columnList = "category"),
    @Index(name = "idx_user_bot_score", columnList = "bot_score")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAnalytics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "wallet_address", nullable = false, unique = true, length = 42)
    private String walletAddress;

    @Column(name = "total_trades", nullable = false)
    @Builder.Default
    private Integer totalTrades = 0;

    @Column(name = "bot_score", nullable = false)
    @Builder.Default
    private Integer botScore = 0;

    @Column(name = "category", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private DetectedBot.BotCategory category = DetectedBot.BotCategory.HUMAN;

    @Column(name = "is_flagged", nullable = false)
    @Builder.Default
    private Boolean isFlagged = false;

    @Column(name = "avg_interval")
    private Double avgInterval;  // Average time between trades in seconds

    @Column(name = "unique_hours_traded")
    private Integer uniqueHoursTraded;

    @Column(name = "first_trade")
    private LocalDateTime firstTrade;

    @Column(name = "last_trade")
    private LocalDateTime lastTrade;

    @Column(name = "last_analyzed")
    private LocalDateTime lastAnalyzed;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
