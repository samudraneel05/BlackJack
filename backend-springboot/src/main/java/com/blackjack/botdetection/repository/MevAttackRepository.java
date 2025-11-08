package com.blackjack.botdetection.repository;

import com.blackjack.botdetection.model.MevAttack;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MevAttackRepository extends JpaRepository<MevAttack, Long> {
    
    Optional<MevAttack> findByAttackId(String attackId);
    
    List<MevAttack> findByAttackerAddress(String attackerAddress);
    
    List<MevAttack> findByVictimAddress(String victimAddress);
    
    List<MevAttack> findByAttackType(MevAttack.MevAttackType attackType);
    
    List<MevAttack> findBySeverity(MevAttack.Severity severity);
    
    List<MevAttack> findByBlockNumber(Long blockNumber);
    
    List<MevAttack> findByDetectedAtAfter(LocalDateTime dateTime);
    
    List<MevAttack> findTop100ByOrderByDetectedAtDesc();
    
    @Query("SELECT m FROM MevAttack m WHERE m.detectedAt >= :startTime ORDER BY m.detectedAt DESC")
    List<MevAttack> findRecentAttacks(LocalDateTime startTime);
    
    @Query("SELECT m FROM MevAttack m WHERE m.attackType = 'SANDWICH' ORDER BY m.detectedAt DESC")
    List<MevAttack> findAllSandwichAttacks();
    
    @Query("SELECT m FROM MevAttack m WHERE m.severity = 'CRITICAL' ORDER BY m.detectedAt DESC")
    List<MevAttack> findCriticalAttacks();
    
    @Query("SELECT COUNT(m) FROM MevAttack m WHERE m.attackType = :attackType")
    Long countByAttackType(MevAttack.MevAttackType attackType);
    
    @Query("SELECT SUM(m.extractedValueUsd) FROM MevAttack m")
    Double getTotalExtractedValueUsd();
    
    @Query("SELECT COUNT(DISTINCT m.attackerAddress) FROM MevAttack m")
    Long countDistinctAttackers();
    
    @Query("SELECT COUNT(DISTINCT m.victimAddress) FROM MevAttack m")
    Long countDistinctVictims();
}
