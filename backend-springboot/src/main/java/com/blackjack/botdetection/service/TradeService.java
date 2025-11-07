package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.TradeResponse;
import com.blackjack.botdetection.model.Trade;
import com.blackjack.botdetection.repository.TradeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service for managing trade data
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class TradeService {

    private final TradeRepository tradeRepository;

    /**
     * Save a new trade
     */
    @Transactional
    public Trade saveTrade(Trade trade) {
        // Check if trade already exists
        if (tradeRepository.existsByTransactionHash(trade.getTransactionHash())) {
            log.debug("Trade already exists: {}", trade.getTransactionHash());
            return tradeRepository.findByTransactionHash(trade.getTransactionHash()).orElse(trade);
        }

        log.info("Saving new trade: {} for wallet: {}", trade.getTransactionHash(), trade.getWalletAddress());
        return tradeRepository.save(trade);
    }

    /**
     * Get all trades for a wallet address
     */
    public List<TradeResponse> getTradesByWallet(String walletAddress) {
        log.debug("Fetching trades for wallet: {}", walletAddress);
        List<Trade> trades = tradeRepository.findByWalletAddressOrderByTimestampDesc(walletAddress);
        return trades.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get trades for a wallet within a time range
     */
    public List<TradeResponse> getTradesByWalletAndTimeRange(
            String walletAddress, 
            LocalDateTime start, 
            LocalDateTime end) {
        log.debug("Fetching trades for wallet: {} from {} to {}", walletAddress, start, end);
        List<Trade> trades = tradeRepository.findByWalletAddressAndTimestampBetween(walletAddress, start, end);
        return trades.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get trade by transaction hash
     */
    public Optional<TradeResponse> getTradeByHash(String transactionHash) {
        return tradeRepository.findByTransactionHash(transactionHash)
            .map(this::convertToResponse);
    }

    /**
     * Get total trade count for a wallet
     */
    public Long getTotalTradeCount(String walletAddress) {
        return tradeRepository.countByWalletAddress(walletAddress);
    }

    /**
     * Get first and last trade for a wallet
     */
    public Optional<Trade> getFirstTrade(String walletAddress) {
        return tradeRepository.findFirstByWalletAddressOrderByTimestampAsc(walletAddress);
    }

    public Optional<Trade> getLastTrade(String walletAddress) {
        return tradeRepository.findFirstByWalletAddressOrderByTimestampDesc(walletAddress);
    }

    /**
     * Create trade from blockchain data
     */
    @Transactional
    public Trade createTradeFromBlockchain(
            String walletAddress,
            String transactionHash,
            Long blockNumber,
            BigDecimal amount,
            String tokenIn,
            String tokenOut,
            LocalDateTime timestamp,
            BigDecimal gasPrice,
            Long gasUsed) {
        
        Trade trade = Trade.builder()
            .walletAddress(walletAddress)
            .transactionHash(transactionHash)
            .blockNumber(blockNumber)
            .amount(amount)
            .tokenIn(tokenIn)
            .tokenOut(tokenOut)
            .timestamp(timestamp)
            .gasPrice(gasPrice)
            .gasUsed(gasUsed)
            .build();

        return saveTrade(trade);
    }

    /**
     * Convert Trade entity to TradeResponse DTO
     */
    private TradeResponse convertToResponse(Trade trade) {
        return TradeResponse.builder()
            .id(trade.getId())
            .walletAddress(trade.getWalletAddress())
            .transactionHash(trade.getTransactionHash())
            .blockNumber(trade.getBlockNumber())
            .amount(trade.getAmount())
            .tokenIn(trade.getTokenIn())
            .tokenOut(trade.getTokenOut())
            .timestamp(trade.getTimestamp())
            .gasPrice(trade.getGasPrice())
            .gasUsed(trade.getGasUsed())
            .build();
    }
}
