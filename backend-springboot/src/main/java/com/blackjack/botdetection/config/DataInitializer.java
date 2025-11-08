package com.blackjack.botdetection.config;

import com.blackjack.botdetection.dto.BotAnalysisResult;
import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.model.Trade;
import com.blackjack.botdetection.repository.DetectedBotRepository;
import com.blackjack.botdetection.repository.TradeRepository;
import com.blackjack.botdetection.service.BotDetectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Data initializer to populate sample data on startup
 * This provides demo data for the Live Feed and dashboard
 */
@Configuration
@Slf4j
@RequiredArgsConstructor
public class DataInitializer {

    private final DetectedBotRepository detectedBotRepository;
    private final TradeRepository tradeRepository;
    private final BotDetectionService botDetectionService;

    @Bean
    CommandLineRunner initDatabase() {
        return args -> {
            // Check if we already have bots (not just count)
            long botCount = detectedBotRepository.count();
            long tradeCount = tradeRepository.count();
            
            if (botCount > 0 || tradeCount > 0) {
                log.info("Database already has {} bots and {} trades. Skipping sample data initialization.", botCount, tradeCount);
                return;
            }

            log.info("Initializing sample data for demo purposes...");

            // Create sample wallet addresses
            String[] sampleWallets = {
                "0x742d35Cc6634C0532925a3b844Bc9e7595f0bED1",
                "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE",
                "0x78e89a3a0f3E1b844BC91e76995E0B633f2D12h4",
                "0xD6216fC19DB775Df9774a6E33526131dA7D19a96",
                "0x4Fabb145d64652a948d72533023f6E7A623C7C53",
                "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
                "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD",
                "0xBE0eB53F46cd790Cd13851d5EFf43D12404d33E8",
                "0x28C6c06298d514Db089934071355E5743bf21d60",
                "0x21a31Ee1afC51d94C2eFcCAa2092aD1028285549"
            };

            Random random = new Random(42); // Fixed seed for reproducibility
            LocalDateTime now = LocalDateTime.now();

            for (int i = 0; i < sampleWallets.length; i++) {
                String wallet = sampleWallets[i];
                
                // Create trades for this wallet
                int tradesPerWallet = 5 + random.nextInt(15); // 5-20 trades per wallet
                List<Trade> trades = new ArrayList<>();
                
                for (int j = 0; j < tradesPerWallet; j++) {
                    Trade trade = Trade.builder()
                        .walletAddress(wallet)
                        .transactionHash("0x" + generateRandomHex(64))
                        .blockNumber((long) (17000000 + random.nextInt(100000)))
                        .timestamp(now.minusHours(random.nextInt(72))) // Random time in last 3 days
                        .tokenIn("0x" + generateRandomHex(40)) // Random token address
                        .tokenOut("0x" + generateRandomHex(40)) // Random token address
                        .amount(BigDecimal.valueOf(random.nextDouble() * 10)) // 0-10 ETH
                        .gasUsed((long) (21000 + random.nextInt(100000)))
                        .gasPrice(BigDecimal.valueOf(20 + random.nextInt(100))) // 20-120 Gwei
                        .build();
                    
                    trades.add(trade);
                }
                
                // Save trades
                tradeRepository.saveAll(trades);
                
                // Analyze wallet and classify as bot
                BotAnalysisResult analysis = botDetectionService.analyzeWallet(wallet);
                DetectedBot bot = botDetectionService.classifyAndSaveBot(wallet, analysis);
                
                log.info("Created sample wallet {} with {} trades - Category: {}, Score: {}", 
                    wallet, tradeCount, bot.getCategory(), bot.getBotScore());
            }

            log.info("Sample data initialization complete! Created {} wallets with trades.", sampleWallets.length);
        };
    }

    private String generateRandomHex(int length) {
        StringBuilder hex = new StringBuilder();
        String hexChars = "0123456789abcdef";
        Random random = new Random();
        
        for (int i = 0; i < length; i++) {
            hex.append(hexChars.charAt(random.nextInt(hexChars.length())));
        }
        
        return hex.toString();
    }
}
