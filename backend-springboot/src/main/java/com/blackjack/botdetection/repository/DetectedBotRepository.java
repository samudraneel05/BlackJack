package com.blackjack.botdetection.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.blackjack.botdetection.model.DetectedBot;

/**
 * Repository for DetectedBot entity
 */
@Repository
public interface DetectedBotRepository extends JpaRepository<DetectedBot, Long> {

    /**
     * Find bot by wallet address
     */
    Optional<DetectedBot> findByWalletAddress(String walletAddress);

    /**
     * Find all bots by category
     */
    List<DetectedBot> findByCategory(DetectedBot.BotCategory category);

    /**
     * Find all bots by category and order by bot score descending
     */
    List<DetectedBot> findByCategoryOrderByBotScoreDesc(DetectedBot.BotCategory category);

    /**
     * Find flagged bots
     */
    List<DetectedBot> findByIsFlaggedTrue();

    /**
     * Find bots flagged on-chain
     */
    List<DetectedBot> findByFlaggedOnChainTrue();

    /**
     * Find bots by risk level
     */
    List<DetectedBot> findByRiskLevel(DetectedBot.RiskLevel riskLevel);

    /**
     * Find bots detected within a time range
     */
    List<DetectedBot> findByDetectedAtBetween(LocalDateTime start, LocalDateTime end);

    /**
     * Find good bots (market makers, arbitrage bots)
     */
    @Query("SELECT b FROM DetectedBot b WHERE b.category = 'GOOD_BOT' ORDER BY b.liquidityProvided DESC")
    List<DetectedBot> findGoodBots();

    /**
     * Find bad bots ordered by risk level
     */
    @Query("SELECT b FROM DetectedBot b WHERE b.category = 'BAD_BOT' ORDER BY b.riskLevel DESC, b.botScore DESC")
    List<DetectedBot> findBadBots();

    /**
     * Count bots by category
     */
    @Query("SELECT COUNT(b) FROM DetectedBot b WHERE b.category = :category")
    Long countByCategory(@Param("category") DetectedBot.BotCategory category);

    /**
     * Find top N bots by score
     */
    @Query("SELECT b FROM DetectedBot b ORDER BY b.botScore DESC")
    List<DetectedBot> findTopBotsByScore();

    /**
     * Check if wallet is flagged
     */
    @Query("SELECT CASE WHEN COUNT(b) > 0 THEN true ELSE false END FROM DetectedBot b WHERE b.walletAddress = :walletAddress AND b.isFlagged = true")
    boolean isWalletFlagged(@Param("walletAddress") String walletAddress);
    
    /**
     * Find recent wallets with pagination - sorted by detection time DESC
     * This uses DB-level sorting and limiting (efficient!)
     */
    @Query("SELECT b FROM DetectedBot b ORDER BY b.detectedAt DESC")
    Page<DetectedBot> findRecentWallets(Pageable pageable);
    
    /**
     * Stream recent wallets (for large datasets)
     */
    @Query("SELECT b FROM DetectedBot b ORDER BY b.detectedAt DESC")
    List<DetectedBot> findTopNRecentWallets(Pageable pageable);
}
