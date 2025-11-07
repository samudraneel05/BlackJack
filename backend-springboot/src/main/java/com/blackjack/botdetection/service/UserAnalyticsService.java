package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.UserAnalyticsResponse;
import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.model.Trade;
import com.blackjack.botdetection.model.UserAnalytics;
import com.blackjack.botdetection.repository.UserAnalyticsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Service for managing user analytics
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class UserAnalyticsService {

    private final UserAnalyticsRepository userAnalyticsRepository;
    private final TradeService tradeService;

    /**
     * Get or create analytics for a wallet
     */
    @Transactional
    public UserAnalytics getOrCreateAnalytics(String walletAddress) {
        return userAnalyticsRepository.findByWalletAddress(walletAddress)
            .orElseGet(() -> createNewAnalytics(walletAddress));
    }

    /**
     * Create new analytics entry
     */
    private UserAnalytics createNewAnalytics(String walletAddress) {
        UserAnalytics analytics = UserAnalytics.builder()
            .walletAddress(walletAddress)
            .totalTrades(0)
            .botScore(0)
            .category(DetectedBot.BotCategory.HUMAN)
            .isFlagged(false)
            .build();
        
        return userAnalyticsRepository.save(analytics);
    }

    /**
     * Update analytics for a wallet based on recent trades
     */
    @Transactional
    public UserAnalytics updateAnalytics(String walletAddress, List<Trade> trades) {
        log.info("Updating analytics for wallet: {}", walletAddress);

        UserAnalytics analytics = getOrCreateAnalytics(walletAddress);

        // Update basic stats
        analytics.setTotalTrades(trades.size());

        if (!trades.isEmpty()) {
            // Calculate average interval between trades
            Double avgInterval = calculateAverageInterval(trades);
            analytics.setAvgInterval(avgInterval);

            // Calculate unique hours traded
            int uniqueHours = calculateUniqueHoursTraded(trades);
            analytics.setUniqueHoursTraded(uniqueHours);

            // Set first and last trade times
            Optional<Trade> firstTrade = tradeService.getFirstTrade(walletAddress);
            Optional<Trade> lastTrade = tradeService.getLastTrade(walletAddress);
            
            firstTrade.ifPresent(trade -> analytics.setFirstTrade(trade.getTimestamp()));
            lastTrade.ifPresent(trade -> analytics.setLastTrade(trade.getTimestamp()));
        }

        analytics.setLastAnalyzed(LocalDateTime.now());

        return userAnalyticsRepository.save(analytics);
    }

    /**
     * Update analytics with bot detection results
     */
    @Transactional
    public UserAnalytics updateWithBotDetection(String walletAddress, DetectedBot bot) {
        UserAnalytics analytics = getOrCreateAnalytics(walletAddress);
        
        analytics.setBotScore(bot.getBotScore());
        analytics.setCategory(bot.getCategory());
        analytics.setIsFlagged(bot.getIsFlagged());
        analytics.setLastAnalyzed(LocalDateTime.now());

        return userAnalyticsRepository.save(analytics);
    }

    /**
     * Get analytics response for a wallet
     */
    public Optional<UserAnalyticsResponse> getAnalyticsResponse(String walletAddress) {
        return userAnalyticsRepository.findByWalletAddress(walletAddress)
            .map(this::convertToResponse);
    }

    /**
     * Get all flagged users
     */
    public List<UserAnalyticsResponse> getFlaggedUsers() {
        return userAnalyticsRepository.findByIsFlaggedTrue().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get top traders by trade count
     */
    public List<UserAnalyticsResponse> getTopTraders(int limit) {
        return userAnalyticsRepository.findTopTraders().stream()
            .limit(limit)
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get suspicious users (high bot score but not flagged)
     */
    public List<UserAnalyticsResponse> getSuspiciousUsers() {
        return userAnalyticsRepository.findSuspiciousUsers().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Calculate average time interval between trades
     */
    private Double calculateAverageInterval(List<Trade> trades) {
        if (trades.size() < 2) return null;

        // Sort trades by timestamp
        List<Trade> sortedTrades = trades.stream()
            .sorted((t1, t2) -> t1.getTimestamp().compareTo(t2.getTimestamp()))
            .collect(Collectors.toList());

        double totalSeconds = 0;
        int intervalCount = 0;

        for (int i = 0; i < sortedTrades.size() - 1; i++) {
            Duration duration = Duration.between(
                sortedTrades.get(i).getTimestamp(), 
                sortedTrades.get(i + 1).getTimestamp()
            );
            totalSeconds += duration.getSeconds();
            intervalCount++;
        }

        return intervalCount > 0 ? totalSeconds / intervalCount : null;
    }

    /**
     * Calculate unique hours traded (0-23)
     */
    private int calculateUniqueHoursTraded(List<Trade> trades) {
        Set<Integer> uniqueHours = trades.stream()
            .map(trade -> trade.getTimestamp().getHour())
            .collect(Collectors.toSet());
        
        return uniqueHours.size();
    }

    /**
     * Convert UserAnalytics to response DTO
     */
    private UserAnalyticsResponse convertToResponse(UserAnalytics analytics) {
        return UserAnalyticsResponse.builder()
            .walletAddress(analytics.getWalletAddress())
            .totalTrades(analytics.getTotalTrades())
            .botScore(analytics.getBotScore())
            .category(analytics.getCategory())
            .isFlagged(analytics.getIsFlagged())
            .avgInterval(analytics.getAvgInterval())
            .uniqueHoursTraded(analytics.getUniqueHoursTraded())
            .firstTrade(analytics.getFirstTrade())
            .lastTrade(analytics.getLastTrade())
            .lastAnalyzed(analytics.getLastAnalyzed())
            .build();
    }
}
