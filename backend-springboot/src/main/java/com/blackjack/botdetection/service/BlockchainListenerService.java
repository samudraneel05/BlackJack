package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.BotAnalysisResult;
import com.blackjack.botdetection.model.DetectedBot;
import com.blackjack.botdetection.model.Trade;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.web3j.protocol.core.methods.response.EthBlock;
import org.web3j.protocol.core.methods.response.Transaction;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.util.List;

/**
 * Service for monitoring blockchain events and processing trades
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class BlockchainListenerService {

    private final Web3Service web3Service;
    private final TradeService tradeService;
    private final BotDetectionService botDetectionService;
    private final UserAnalyticsService userAnalyticsService;
    // Temporarily disabled WebSocket
    // private final SimpMessagingTemplate messagingTemplate;

    private BigInteger lastProcessedBlock = BigInteger.ZERO;

    /**
     * Scheduled task to listen for new blocks
     * Runs every 5 seconds
     * TEMPORARILY DISABLED - Web3 connection not required for demo
     */
    // @Scheduled(fixedDelay = 5000)
    @Async
    public void listenToNewBlocks() {
        // Check if blockchain is available
        if (!web3Service.isBlockchainEnabled()) {
            log.trace("Blockchain listener disabled - no connection available");
            return;
        }
        
        try {
            BigInteger currentBlock = web3Service.getCurrentBlockNumber();

            // Initialize if first run
            if (lastProcessedBlock.equals(BigInteger.ZERO)) {
                lastProcessedBlock = currentBlock.subtract(BigInteger.valueOf(10)); // Start from 10 blocks ago
                log.info("Starting blockchain listener from block: {}", lastProcessedBlock);
            }

            // Process new blocks
            while (lastProcessedBlock.compareTo(currentBlock) < 0) {
                lastProcessedBlock = lastProcessedBlock.add(BigInteger.ONE);
                processBlock(lastProcessedBlock);
            }

        } catch (Exception e) {
            log.error("Error in blockchain listener", e);
        }
    }

    /**
     * Process a single block
     */
    @Async
    public void processBlock(BigInteger blockNumber) {
        try {
            log.debug("Processing block: {}", blockNumber);

            web3Service.getBlock(blockNumber).ifPresent(block -> {
                @SuppressWarnings("unchecked")
                List<EthBlock.TransactionResult<Transaction>> transactions = 
                    (List<EthBlock.TransactionResult<Transaction>>) (List<?>) block.getTransactions();
                
                for (EthBlock.TransactionResult<Transaction> txResult : transactions) {
                    EthBlock.TransactionObject txObject = (EthBlock.TransactionObject) txResult;
                    Transaction tx = txObject.get();
                    
                    // Process transaction
                    processTransaction(tx, block);
                }
            });

        } catch (Exception e) {
            log.error("Error processing block: {}", blockNumber, e);
        }
    }

    /**
     * Process a single transaction
     */
    @Async
    public void processTransaction(Transaction tx, EthBlock.Block block) {
        try {
            String fromAddress = tx.getFrom();
            String toAddress = tx.getTo();
            
            if (toAddress == null) {
                // Contract creation, skip
                return;
            }

            // Convert transaction value from Wei to ETH
            BigDecimal amount = web3Service.weiToEth(tx.getValue());

            // Only process transactions with value > 0
            if (amount.compareTo(BigDecimal.ZERO) > 0) {
                
                // Create trade record
                Trade trade = tradeService.createTradeFromBlockchain(
                    fromAddress,
                    tx.getHash(),
                    block.getNumber().longValue(),
                    amount,
                    fromAddress, // tokenIn (simplified)
                    toAddress,   // tokenOut (simplified)
                    web3Service.timestampToLocalDateTime(block.getTimestamp()),
                    web3Service.weiToEth(tx.getGasPrice()),
                    tx.getGas().longValue()
                );

                log.info("Processed trade: {} from {} amount: {}", 
                    tx.getHash(), fromAddress, amount);

                // Trigger bot detection analysis for this address
                analyzeTradingBehavior(fromAddress);
            }

        } catch (Exception e) {
            log.error("Error processing transaction: {}", tx.getHash(), e);
        }
    }

    /**
     * Analyze trading behavior for bot detection
     */
    @Async
    public void analyzeTradingBehavior(String walletAddress) {
        try {
            log.debug("Analyzing trading behavior for: {}", walletAddress);

            // Perform bot detection analysis
            BotAnalysisResult analysis = botDetectionService.analyzeWallet(walletAddress);

            // Classify and save bot
            DetectedBot bot = botDetectionService.classifyAndSaveBot(walletAddress, analysis);

            // Update user analytics
            List<Trade> trades = tradeService.getTradesByWallet(walletAddress)
                .stream()
                .map(tradeResponse -> Trade.builder()
                    .walletAddress(tradeResponse.getWalletAddress())
                    .transactionHash(tradeResponse.getTransactionHash())
                    .timestamp(tradeResponse.getTimestamp())
                    .amount(tradeResponse.getAmount())
                    .build())
                .toList();

            userAnalyticsService.updateAnalytics(walletAddress, trades);
            userAnalyticsService.updateWithBotDetection(walletAddress, bot);

            log.info("Completed analysis for {}: Score={}, Category={}", 
                walletAddress, bot.getBotScore(), bot.getCategory());

            // Broadcast real-time update via WebSocket - TEMPORARILY DISABLED
            // broadcastBotDetection(bot);

        } catch (Exception e) {
            log.error("Error analyzing wallet: {}", walletAddress, e);
        }
    }

    /**
     * Broadcast bot detection event to WebSocket clients
     * TEMPORARILY DISABLED - Enable after WebSocket dependency is fixed
     */
    /*
    private void broadcastBotDetection(DetectedBot bot) {
        try {
            BotDetectionEvent event = BotDetectionEvent.fromDetectedBot(bot, "NEW_BOT_DETECTED");
            messagingTemplate.convertAndSend("/topic/bot-detections", event);
            log.debug("Broadcasted bot detection event for wallet: {}", bot.getWalletAddress());
        } catch (Exception e) {
            log.error("Error broadcasting bot detection event", e);
        }
    }
    */

    /**
     * Get last processed block number
     */
    public BigInteger getLastProcessedBlock() {
        return lastProcessedBlock;
    }
}
