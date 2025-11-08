package com.blackjack.botdetection.repository;

import com.blackjack.botdetection.model.MevBot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MevBotRepository extends JpaRepository<MevBot, Long> {
    
    Optional<MevBot> findByBotAddress(String botAddress);
    
    List<MevBot> findByIsBlocked(Boolean isBlocked);
    
    List<MevBot> findTop20ByOrderByTotalExtractedValueDesc();
    
    List<MevBot> findTop20ByOrderByTotalAttacksDesc();
    
    @Query("SELECT m FROM MevBot m WHERE m.isBlocked = false ORDER BY m.riskScore DESC")
    List<MevBot> findTopUnblockedBotsByRisk();
    
    @Query("SELECT COUNT(m) FROM MevBot m WHERE m.isBlocked = true")
    Long countBlockedBots();
    
    @Query("SELECT SUM(m.totalExtractedValueUsd) FROM MevBot m")
    Double getTotalExtractedByAllBots();
    
    @Query("SELECT m FROM MevBot m WHERE m.totalAttacks > :threshold ORDER BY m.totalAttacks DESC")
    List<MevBot> findBotsWithAttacksAbove(Integer threshold);
}
