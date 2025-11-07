package com.blackjack.botdetection.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.blackjack.botdetection.model.PriceFeed;

/**
 * Repository for PriceFeed entity
 */
@Repository
public interface PriceFeedRepository extends JpaRepository<PriceFeed, Long> {

    /**
     * Find price feed by symbol
     */
    Optional<PriceFeed> findFirstBySymbolOrderByPublishTimeDesc(String symbol);

    /**
     * Find price feed by price ID
     */
    Optional<PriceFeed> findFirstByPriceIdOrderByPublishTimeDesc(String priceId);

    /**
     * Find price feeds by symbol within time range
     */
    List<PriceFeed> findBySymbolAndPublishTimeBetween(String symbol, Instant start, Instant end);

    /**
     * Find all price feeds for a symbol ordered by time
     */
    List<PriceFeed> findBySymbolOrderByPublishTimeDesc(String symbol);

    /**
     * Get latest prices for all symbols
     */
    @Query("SELECT p FROM PriceFeed p WHERE p.id IN " +
           "(SELECT MAX(p2.id) FROM PriceFeed p2 GROUP BY p2.symbol)")
    List<PriceFeed> findLatestPriceFeeds();

    /**
     * Get latest price for a specific symbol
     */
    @Query("SELECT p FROM PriceFeed p WHERE p.symbol = :symbol " +
           "ORDER BY p.publishTime DESC LIMIT 1")
    Optional<PriceFeed> findLatestBySymbol(@Param("symbol") String symbol);
}
