package com.blackjack.botdetection.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.blackjack.botdetection.model.Trade;

/**
 * Repository for Trade entity
 */
@Repository
public interface TradeRepository extends JpaRepository<Trade, Long> {

    /**
     * Find trade by transaction hash
     */
    Optional<Trade> findByTransactionHash(String transactionHash);

    /**
     * Find all trades by wallet address
     */
    List<Trade> findByWalletAddressOrderByTimestampDesc(String walletAddress);

    /**
     * Find trades by wallet address within time range
     */
    List<Trade> findByWalletAddressAndTimestampBetween(
        String walletAddress, 
        LocalDateTime start, 
        LocalDateTime end
    );

    /**
     * Find recent trades for a wallet (limit N)
     */
    @Query("SELECT t FROM Trade t WHERE t.walletAddress = :walletAddress ORDER BY t.timestamp DESC")
    List<Trade> findRecentTradesByWallet(@Param("walletAddress") String walletAddress);

    /**
     * Count total trades for a wallet
     */
    Long countByWalletAddress(String walletAddress);

    /**
     * Find trades within a time range
     */
    List<Trade> findByTimestampBetween(LocalDateTime start, LocalDateTime end);

    /**
     * Find first trade by wallet
     */
    Optional<Trade> findFirstByWalletAddressOrderByTimestampAsc(String walletAddress);

    /**
     * Find last trade by wallet
     */
    Optional<Trade> findFirstByWalletAddressOrderByTimestampDesc(String walletAddress);

    /**
     * Get trade intervals for bot detection analysis
     */
    @Query("SELECT t.timestamp FROM Trade t WHERE t.walletAddress = :walletAddress ORDER BY t.timestamp ASC")
    List<LocalDateTime> findTradeTimestampsByWallet(@Param("walletAddress") String walletAddress);

    /**
     * Check if transaction hash exists
     */
    boolean existsByTransactionHash(String transactionHash);

    /**
     * Find trades after a specific timestamp
     */
    List<Trade> findByTimestampAfter(LocalDateTime timestamp);
}
