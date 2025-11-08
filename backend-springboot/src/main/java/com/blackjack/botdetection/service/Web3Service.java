package com.blackjack.botdetection.service;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameter;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.response.EthBlock;
import org.web3j.protocol.core.methods.response.EthBlockNumber;
import org.web3j.protocol.core.methods.response.EthGasPrice;
import org.web3j.protocol.core.methods.response.EthGetBalance;
import org.web3j.protocol.core.methods.response.EthGetCode;
import org.web3j.protocol.core.methods.response.EthGetTransactionReceipt;
import org.web3j.protocol.core.methods.response.EthTransaction;
import org.web3j.protocol.core.methods.response.Transaction;
import org.web3j.protocol.core.methods.response.TransactionReceipt;
import org.web3j.protocol.core.methods.response.Web3ClientVersion;
import org.web3j.protocol.http.HttpService;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;

/**
 * Service for blockchain interaction using Web3j
 */
@Service
@Slf4j
public class Web3Service {

    @Value("${blockchain.rpc-url}")
    private String rpcUrl;

    @Value("${blockchain.contract-address}")
    private String contractAddress;

    @Value("${blockchain.chain-id}")
    private Long chainId;

    private Web3j web3j;

    @PostConstruct
    public void init() {
        log.info("Initializing Web3j with RPC URL: {}", rpcUrl);
        this.web3j = Web3j.build(new HttpService(rpcUrl));
        
        try {
            Web3ClientVersion version = web3j.web3ClientVersion().send();
            log.info("Connected to Ethereum node: {}", version.getWeb3ClientVersion());
        } catch (IOException e) {
            log.error("Failed to connect to Ethereum node", e);
        }
    }

    /**
     * Get current block number
     */
    public BigInteger getCurrentBlockNumber() throws IOException {
        EthBlockNumber blockNumber = web3j.ethBlockNumber().send();
        return blockNumber.getBlockNumber();
    }

    /**
     * Get block by number
     */
    public Optional<EthBlock.Block> getBlock(BigInteger blockNumber) throws IOException {
        EthBlock ethBlock = web3j.ethGetBlockByNumber(
            DefaultBlockParameter.valueOf(blockNumber), 
            true
        ).send();
        
        return Optional.ofNullable(ethBlock.getBlock());
    }

    /**
     * Get transaction by hash
     */
    public Optional<Transaction> getTransaction(String transactionHash) throws IOException {
        EthTransaction transaction = web3j.ethGetTransactionByHash(transactionHash).send();
        return transaction.getTransaction();
    }

    /**
     * Get transaction receipt
     */
    public Optional<TransactionReceipt> getTransactionReceipt(String transactionHash) throws IOException {
        EthGetTransactionReceipt receipt = web3j.ethGetTransactionReceipt(transactionHash).send();
        return receipt.getTransactionReceipt();
    }

    /**
     * Get balance of an address
     */
    public BigDecimal getBalance(String address) throws IOException {
        EthGetBalance balance = web3j.ethGetBalance(address, DefaultBlockParameterName.LATEST).send();
        BigInteger wei = balance.getBalance();
        return weiToEth(wei);
    }

    /**
     * Check if address is a contract
     */
    public boolean isContract(String address) throws IOException {
        EthGetCode code = web3j.ethGetCode(address, DefaultBlockParameterName.LATEST).send();
        String contractCode = code.getCode();
        return contractCode != null && !contractCode.equals("0x");
    }

    /**
     * Get gas price
     */
    public BigInteger getGasPrice() throws IOException {
        EthGasPrice gasPrice = web3j.ethGasPrice().send();
        return gasPrice.getGasPrice();
    }

    /**
     * Convert Wei to ETH
     */
    public BigDecimal weiToEth(BigInteger wei) {
        return new BigDecimal(wei).divide(new BigDecimal("1000000000000000000"));
    }

    /**
     * Convert ETH to Wei
     */
    public BigInteger ethToWei(BigDecimal eth) {
        return eth.multiply(new BigDecimal("1000000000000000000")).toBigInteger();
    }

    /**
     * Convert block timestamp to LocalDateTime
     */
    public LocalDateTime timestampToLocalDateTime(BigInteger timestamp) {
        return LocalDateTime.ofInstant(
            Instant.ofEpochSecond(timestamp.longValue()),
            ZoneId.systemDefault()
        );
    }

    /**
     * Get Web3j instance for advanced operations
     */
    public Web3j getWeb3j() {
        return web3j;
    }

    /**
     * Health check - verify connection to blockchain
     */
    public boolean isConnected() {
        try {
            web3j.ethBlockNumber().send();
            return true;
        } catch (IOException e) {
            log.error("Blockchain connection check failed", e);
            return false;
        }
    }
}
