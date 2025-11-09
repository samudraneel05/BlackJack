package com.blackjack.botdetection.model;

import java.math.BigDecimal;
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
 * Entity representing blockchain trades
 */
@Entity
@Table(name = "trades", indexes = {
    @Index(name = "idx_trade_wallet", columnList = "wallet_address"),
    @Index(name = "idx_trade_timestamp", columnList = "timestamp"),
    @Index(name = "idx_trade_tx_hash", columnList = "transaction_hash"),
    @Index(name = "idx_trade_counterparty", columnList = "counterparty_address")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Trade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "wallet_address", nullable = false, length = 42)
    private String walletAddress;

    @Column(name = "counterparty_address", length = 42)
    private String counterpartyAddress;

    @Column(name = "transaction_hash", nullable = false, unique = true, length = 66)
    private String transactionHash;

    @Column(name = "block_number", nullable = false)
    private Long blockNumber;

    @Column(name = "amount", nullable = false, precision = 30, scale = 18)
    private BigDecimal amount;

    @Column(name = "token_in", length = 42)
    private String tokenIn;

    @Column(name = "token_out", length = 42)
    private String tokenOut;

    @Column(name = "timestamp", nullable = false)
    private LocalDateTime timestamp;

    @Column(name = "gas_price", precision = 30, scale = 18)
    private BigDecimal gasPrice;

    @Column(name = "gas_used")
    private Long gasUsed;

    @Column(name = "target_contract", length = 42)
    private String targetContract;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
