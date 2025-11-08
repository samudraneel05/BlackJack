package com.blackjack.botdetection.config;

import com.blackjack.botdetection.model.MevAttack;
import com.blackjack.botdetection.repository.MevAttackRepository;
import com.blackjack.botdetection.service.MevDetectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Initializes sample MEV attack data for testing and demo purposes
 */
@Configuration
@Slf4j
@RequiredArgsConstructor
public class MevDataInitializer {

    private final MevAttackRepository mevAttackRepository;
    private final MevDetectionService mevDetectionService;

    @Bean
    public CommandLineRunner initializeMevData() {
        return args -> {
            if (mevAttackRepository.count() > 0) {
                log.info("MEV attack data already exists, skipping initialization");
                return;
            }

            log.info("🔧 Initializing sample MEV attack data...");

            // Sample MEV bot addresses
            String[] mevBots = {
                "0x6b75d8AF000000e20B7a7DDf000Ba900b4009A80",
                "0x00000000003b3cc22aF3aE1EAc0440BcEe416B40",
                "0x000000000dfDe7deaF24138722987c9a6991e2D4",
                "0xA69babEF1cA67A37Ffaf7a485DfFF3382056e78C",
                "0x7c1E3A9C3B8B8B8B8B8B8B8B8B8B8B8B8B8B8B8B"
            };

            // Sample victim addresses
            String[] victims = {
                "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
                "0x8888888888888888888888888888888888888888",
                "0x1111111111111111111111111111111111111111",
                "0x2222222222222222222222222222222222222222",
                "0x3333333333333333333333333333333333333333"
            };

            // Create sample sandwich attacks
            for (int i = 0; i < 15; i++) {
                String attacker = mevBots[i % mevBots.length];
                String victim = victims[i % victims.length];
                
                BigDecimal extractedValue = new BigDecimal(0.05 + (i * 0.1));
                BigDecimal extractedValueUsd = extractedValue.multiply(new BigDecimal("3200")); // Assume ETH = $3200
                
                MevAttack.Severity severity;
                if (extractedValue.compareTo(new BigDecimal("10")) >= 0) {
                    severity = MevAttack.Severity.CRITICAL;
                } else if (extractedValue.compareTo(new BigDecimal("1")) >= 0) {
                    severity = MevAttack.Severity.HIGH;
                } else if (extractedValue.compareTo(new BigDecimal("0.1")) >= 0) {
                    severity = MevAttack.Severity.MEDIUM;
                } else {
                    severity = MevAttack.Severity.LOW;
                }

                MevAttack attack = MevAttack.builder()
                    .attackId(UUID.randomUUID().toString())
                    .attackType(MevAttack.MevAttackType.SANDWICH)
                    .attackerAddress(attacker)
                    .victimAddress(victim)
                    .frontrunTxHash("0x" + UUID.randomUUID().toString().replace("-", "") + String.format("%032d", i))
                    .victimTxHash("0x" + UUID.randomUUID().toString().replace("-", "") + String.format("%032d", i + 1))
                    .backrunTxHash("0x" + UUID.randomUUID().toString().replace("-", "") + String.format("%032d", i + 2))
                    .extractedValue(extractedValue)
                    .extractedValueUsd(extractedValueUsd)
                    .blockNumber(18000000L + i * 10)
                    .severity(severity)
                    .gasPriceFront(new BigDecimal("50000000000")) // 50 Gwei
                    .gasPriceVictim(new BigDecimal("35000000000")) // 35 Gwei
                    .gasPriceBack(new BigDecimal("48000000000")) // 48 Gwei
                    .targetContract("0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D") // Uniswap V2
                    .detectedAt(LocalDateTime.now().minusHours(24 - i))
                    .isConfirmed(true)
                    .confidenceScore(new BigDecimal("85.5"))
                    .build();

                mevAttackRepository.save(attack);

                // Update MEV bot and victim records
                mevDetectionService.updateMevBot(
                    attacker,
                    MevAttack.MevAttackType.SANDWICH,
                    extractedValue,
                    extractedValueUsd
                );

                mevDetectionService.updateVictim(
                    victim,
                    MevAttack.MevAttackType.SANDWICH,
                    extractedValue,
                    extractedValueUsd
                );
            }

            // Create some frontrun attacks
            for (int i = 0; i < 5; i++) {
                String attacker = mevBots[i % mevBots.length];
                String victim = victims[(i + 2) % victims.length];
                
                BigDecimal extractedValue = new BigDecimal(0.03 + (i * 0.05));
                BigDecimal extractedValueUsd = extractedValue.multiply(new BigDecimal("3200"));
                
                MevAttack attack = MevAttack.builder()
                    .attackId(UUID.randomUUID().toString())
                    .attackType(MevAttack.MevAttackType.FRONTRUN)
                    .attackerAddress(attacker)
                    .victimAddress(victim)
                    .frontrunTxHash("0x" + UUID.randomUUID().toString().replace("-", "") + String.format("%032d", i + 100))
                    .victimTxHash("0x" + UUID.randomUUID().toString().replace("-", "") + String.format("%032d", i + 101))
                    .extractedValue(extractedValue)
                    .extractedValueUsd(extractedValueUsd)
                    .blockNumber(18000100L + i * 5)
                    .severity(MevAttack.Severity.MEDIUM)
                    .gasPriceFront(new BigDecimal("60000000000"))
                    .gasPriceVictim(new BigDecimal("40000000000"))
                    .targetContract("0xE592427A0AEce92De3Edee1F18E0157C05861564") // Uniswap V3
                    .detectedAt(LocalDateTime.now().minusHours(12 - i))
                    .isConfirmed(true)
                    .confidenceScore(new BigDecimal("78.2"))
                    .build();

                mevAttackRepository.save(attack);

                mevDetectionService.updateMevBot(
                    attacker,
                    MevAttack.MevAttackType.FRONTRUN,
                    extractedValue,
                    extractedValueUsd
                );

                mevDetectionService.updateVictim(
                    victim,
                    MevAttack.MevAttackType.FRONTRUN,
                    extractedValue,
                    extractedValueUsd
                );
            }

            log.info("✅ Initialized {} sample MEV attacks", mevAttackRepository.count());
            log.info("📊 MEV Statistics:");
            log.info("   - Total attacks: {}", mevAttackRepository.count());
            log.info("   - Sandwich attacks: {}", mevAttackRepository.countByAttackType(MevAttack.MevAttackType.SANDWICH));
            log.info("   - Frontrun attacks: {}", mevAttackRepository.countByAttackType(MevAttack.MevAttackType.FRONTRUN));
        };
    }
}
