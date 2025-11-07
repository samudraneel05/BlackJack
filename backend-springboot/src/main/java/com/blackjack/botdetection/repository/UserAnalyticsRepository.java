package com.blackjack.botdetection.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.model.UserAnalytics;

/**
 * Repository for UserAnalytics entity
 */
@Repository
public interface UserAnalyticsRepository extends JpaRepository<UserAnalytics, Long> {

    /**
     * Find analytics by wallet address
     */
    Optional<UserAnalytics> findByWalletAddress(String walletAddress);

    /**
     * Find all flagged users
     */
    List<UserAnalytics> findByIsFlaggedTrue();

    /**
     * Find users by category
     */
    List<UserAnalytics> findByCategory(DetectedBot.BotCategory category);

    /**
     * Find users with bot score above threshold
     */
    @Query("SELECT u FROM UserAnalytics u WHERE u.botScore >= :minScore ORDER BY u.botScore DESC")
    List<UserAnalytics> findUsersWithScoreAbove(@Param("minScore") Integer minScore);

    /**
     * Find top N active traders by total trades
     */
    @Query("SELECT u FROM UserAnalytics u ORDER BY u.totalTrades DESC")
    List<UserAnalytics> findTopTraders();

    /**
     * Count users by category
     */
    Long countByCategory(DetectedBot.BotCategory category);

    /**
     * Check if wallet exists in analytics
     */
    boolean existsByWalletAddress(String walletAddress);

    /**
     * Find suspicious users (high bot score but not flagged)
     */
    @Query("SELECT u FROM UserAnalytics u WHERE u.botScore >= 60 AND u.isFlagged = false ORDER BY u.botScore DESC")
    List<UserAnalytics> findSuspiciousUsers();
}
