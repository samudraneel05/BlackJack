package com.blackjack.botdetection.repository;

import com.blackjack.botdetection.model.MevVictim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MevVictimRepository extends JpaRepository<MevVictim, Long> {
    
    Optional<MevVictim> findByVictimAddress(String victimAddress);
    
    List<MevVictim> findByIsHighRisk(Boolean isHighRisk);
    
    List<MevVictim> findTop20ByOrderByTotalLossesDesc();
    
    List<MevVictim> findTop20ByOrderByAttackCountDesc();
    
    @Query("SELECT COUNT(m) FROM MevVictim m WHERE m.isHighRisk = true")
    Long countHighRiskVictims();
    
    @Query("SELECT SUM(m.totalLossesUsd) FROM MevVictim m")
    Double getTotalLossesAllVictims();
}
