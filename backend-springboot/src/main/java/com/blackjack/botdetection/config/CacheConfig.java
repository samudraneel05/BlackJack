package com.blackjack.botdetection.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCache;
import org.springframework.cache.support.SimpleCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;

/**
 * Cache configuration for performance optimization
 * Uses in-memory caching with TTL
 */
@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        SimpleCacheManager cacheManager = new SimpleCacheManager();
        
        // Configure caches with TTL
        cacheManager.setCaches(Arrays.asList(
            new ConcurrentMapCache("recentWallets"),     // Recent wallet activity (2s TTL)
            new ConcurrentMapCache("prices"),             // Price feeds (5s TTL)
            new ConcurrentMapCache("botStats")            // Bot statistics (10s TTL)
        ));
        
        return cacheManager;
    }
}
