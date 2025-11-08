package com.blackjack.botdetection.dto;

import com.blackjack.botdetection.model.DetectedBot;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Event DTO for real-time bot detection updates
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BotDetectionEvent {

    private String eventType; // "NEW_BOT_DETECTED", "BOT_UPDATED", "BOT_FLAGGED"
    private String walletAddress;
    private Integer botScore;
    private String category;
    private String prediction;
    private Double confidence;
    private LocalDateTime timestamp;
    private BotStatusResponse botDetails;

    public static BotDetectionEvent fromDetectedBot(DetectedBot bot, String eventType) {
        return BotDetectionEvent.builder()
            .eventType(eventType)
            .walletAddress(bot.getWalletAddress())
            .botScore(bot.getBotScore())
            .category(bot.getCategory().toString())
            .timestamp(LocalDateTime.now())
            .build();
    }
}
