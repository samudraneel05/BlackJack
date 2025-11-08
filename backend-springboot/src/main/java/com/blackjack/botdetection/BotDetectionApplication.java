package com.blackjack.botdetection;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * BlackJack Bot Detection System
 * Spring Boot Application Entry Point
 */
@SpringBootApplication
@EnableAsync
@EnableScheduling
@EnableCaching  // Enable Spring Cache support
public class BotDetectionApplication {

    public static void main(String[] args) {
        SpringApplication.run(BotDetectionApplication.class, args);
        System.out.println("=".repeat(60));
        System.out.println("🛡️  BOT DETECTION SYSTEM RUNNING");
        System.out.println("=".repeat(60));
    }
}
