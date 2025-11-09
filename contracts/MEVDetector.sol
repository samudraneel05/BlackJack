// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title MEVDetector
 * @notice Detects and tracks MEV attacks (sandwich, frontrunning, backrunning)
 * @dev Integrated with BotDetectorWithPyth for comprehensive bot detection
 */
contract MEVDetector is Ownable, ReentrancyGuard {
    
    // MEV Attack Types
    enum MevAttackType {
        SANDWICH,
        FRONTRUN,
        BACKRUN,
        LIQUIDATION,
        ARBITRAGE
    }

    // MEV Attack Severity
    enum Severity {
        LOW,
        MEDIUM,
        HIGH,
        CRITICAL
    }

    struct Transaction {
        address trader;
        address targetContract;
        uint256 gasPrice;
        uint256 value;
        uint256 blockNumber;
        uint256 transactionIndex;
        uint256 timestamp;
        bytes32 txHash;
    }

    struct SandwichAttack {
        bytes32 frontrunTxHash;
        bytes32 victimTxHash;
        bytes32 backrunTxHash;
        address attacker;
        address victim;
        uint256 extractedValue;
        uint256 blockNumber;
        uint256 detectedAt;
        Severity severity;
    }

    struct MevBot {
        address botAddress;
        uint256 totalAttacks;
        uint256 totalExtractedValue;
        uint256 firstSeenAt;
        uint256 lastSeenAt;
        MevAttackType[] attackTypes;
        bool isBlocked;
    }

    struct MevVictim {
        address victimAddress;
        uint256 totalLosses;
        uint256 attackCount;
        uint256 firstAttackAt;
        uint256 lastAttackAt;
    }

    // Storage
    mapping(bytes32 => Transaction) public transactions;
    mapping(bytes32 => SandwichAttack) public sandwichAttacks;
    mapping(address => MevBot) public mevBots;
    mapping(address => MevVictim) public victims;
    mapping(address => bool) public blockedBots;
    
    address[] public detectedMevBots;
    address[] public victimList;
    bytes32[] public sandwichAttackList;

    // Configuration
    uint256 public minGasPriceDiff = 1 gwei; // Minimum gas price difference for frontrun detection
    uint256 public maxBlockDistance = 5; // Maximum blocks to look back for pattern detection
    uint256 public minExtractedValue = 0.01 ether; // Minimum value to flag as attack

    // Events
    event TransactionRecorded(
        bytes32 indexed txHash,
        address indexed trader,
        uint256 gasPrice,
        uint256 blockNumber
    );

    event SandwichAttackDetected(
        bytes32 indexed attackId,
        address indexed attacker,
        address indexed victim,
        uint256 extractedValue,
        Severity severity
    );

    event FrontrunDetected(
        bytes32 indexed txHash,
        address indexed frontrunner,
        address indexed victim,
        uint256 gasPriceDiff
    );

    event MevBotBlocked(
        address indexed botAddress,
        uint256 totalAttacks,
        uint256 totalExtractedValue
    );

    event VictimIdentified(
        address indexed victim,
        uint256 losses,
        uint256 attackCount
    );

    constructor() Ownable(msg.sender) {
        // Initialize with owner
    }

    /**
     * @notice Record a transaction for MEV analysis
     * @param txHash Transaction hash
     * @param trader Address of the trader
     * @param targetContract Contract being interacted with
     * @param gasPrice Gas price used
     * @param value Transaction value
     */
    function recordTransaction(
        bytes32 txHash,
        address trader,
        address targetContract,
        uint256 gasPrice,
        uint256 value
    ) external {
        transactions[txHash] = Transaction({
            trader: trader,
            targetContract: targetContract,
            gasPrice: gasPrice,
            value: value,
            blockNumber: block.number,
            transactionIndex: 0, // Simplified
            timestamp: block.timestamp,
            txHash: txHash
        });

        emit TransactionRecorded(txHash, trader, gasPrice, block.number);
    }

    /**
     * @notice Detect and record sandwich attack
     * @param frontrunTx Frontrun transaction hash
     * @param victimTx Victim transaction hash
     * @param backrunTx Backrun transaction hash
     * @param extractedValue Value extracted from victim
     */
    function reportSandwichAttack(
        bytes32 frontrunTx,
        bytes32 victimTx,
        bytes32 backrunTx,
        uint256 extractedValue
    ) external returns (bytes32) {
        Transaction memory front = transactions[frontrunTx];
        Transaction memory victim = transactions[victimTx];
        Transaction memory back = transactions[backrunTx];

        require(front.trader != address(0), "Frontrun tx not recorded");
        require(victim.trader != address(0), "Victim tx not recorded");
        require(back.trader != address(0), "Backrun tx not recorded");

        // Validate sandwich pattern
        require(front.trader == back.trader, "Frontrun and backrun must be same trader");
        require(front.blockNumber == victim.blockNumber, "Must be in same block");
        require(front.gasPrice > victim.gasPrice, "Invalid gas price pattern");

        bytes32 attackId = keccak256(
            abi.encodePacked(frontrunTx, victimTx, backrunTx, block.timestamp)
        );

        // Determine severity
        Severity severity = calculateSeverity(extractedValue);

        // Record sandwich attack
        sandwichAttacks[attackId] = SandwichAttack({
            frontrunTxHash: frontrunTx,
            victimTxHash: victimTx,
            backrunTxHash: backrunTx,
            attacker: front.trader,
            victim: victim.trader,
            extractedValue: extractedValue,
            blockNumber: front.blockNumber,
            detectedAt: block.timestamp,
            severity: severity
        });

        sandwichAttackList.push(attackId);

        // Update MEV bot tracking
        _updateMevBot(front.trader, extractedValue, MevAttackType.SANDWICH);

        // Update victim tracking
        _updateVictim(victim.trader, extractedValue);

        emit SandwichAttackDetected(attackId, front.trader, victim.trader, extractedValue, severity);

        // Auto-block if critical
        if (severity == Severity.CRITICAL) {
            _blockBot(front.trader);
        }

        return attackId;
    }

    /**
     * @notice Report frontrun attack
     */
    function reportFrontrun(
        bytes32 frontrunTx,
        bytes32 victimTx,
        uint256 extractedValue
    ) external {
        Transaction memory front = transactions[frontrunTx];
        Transaction memory victim = transactions[victimTx];

        require(front.gasPrice > victim.gasPrice + minGasPriceDiff, "Not a frontrun");

        _updateMevBot(front.trader, extractedValue, MevAttackType.FRONTRUN);
        _updateVictim(victim.trader, extractedValue);

        emit FrontrunDetected(frontrunTx, front.trader, victim.trader, front.gasPrice - victim.gasPrice);
    }

    /**
     * @notice Block a MEV bot address
     */
    function blockBot(address botAddress) external onlyOwner {
        _blockBot(botAddress);
    }

    /**
     * @notice Unblock a MEV bot address
     */
    function unblockBot(address botAddress) external onlyOwner {
        blockedBots[botAddress] = false;
        mevBots[botAddress].isBlocked = false;
    }

    /**
     * @notice Check if address is blocked MEV bot
     */
    function isBotBlocked(address botAddress) external view returns (bool) {
        return blockedBots[botAddress];
    }

    /**
     * @notice Get MEV bot statistics
     */
    function getMevBotStats(address botAddress) external view returns (
        uint256 totalAttacks,
        uint256 totalExtractedValue,
        uint256 firstSeenAt,
        uint256 lastSeenAt,
        bool isBlocked
    ) {
        MevBot memory bot = mevBots[botAddress];
        return (
            bot.totalAttacks,
            bot.totalExtractedValue,
            bot.firstSeenAt,
            bot.lastSeenAt,
            bot.isBlocked
        );
    }

    /**
     * @notice Get victim statistics
     */
    function getVictimStats(address victimAddress) external view returns (
        uint256 totalLosses,
        uint256 attackCount,
        uint256 firstAttackAt,
        uint256 lastAttackAt
    ) {
        MevVictim memory victim = victims[victimAddress];
        return (
            victim.totalLosses,
            victim.attackCount,
            victim.firstAttackAt,
            victim.lastAttackAt
        );
    }

    /**
     * @notice Get sandwich attack details
     */
    function getSandwichAttack(bytes32 attackId) external view returns (
        address attacker,
        address victim,
        uint256 extractedValue,
        uint256 blockNumber,
        Severity severity
    ) {
        SandwichAttack memory attack = sandwichAttacks[attackId];
        return (
            attack.attacker,
            attack.victim,
            attack.extractedValue,
            attack.blockNumber,
            attack.severity
        );
    }

    /**
     * @notice Get total number of detected MEV bots
     */
    function getTotalMevBots() external view returns (uint256) {
        return detectedMevBots.length;
    }

    /**
     * @notice Get total number of victims
     */
    function getTotalVictims() external view returns (uint256) {
        return victimList.length;
    }

    /**
     * @notice Get total sandwich attacks detected
     */
    function getTotalSandwichAttacks() external view returns (uint256) {
        return sandwichAttackList.length;
    }

    /**
     * @notice Update configuration
     */
    function updateConfig(
        uint256 _minGasPriceDiff,
        uint256 _maxBlockDistance,
        uint256 _minExtractedValue
    ) external onlyOwner {
        minGasPriceDiff = _minGasPriceDiff;
        maxBlockDistance = _maxBlockDistance;
        minExtractedValue = _minExtractedValue;
    }

    // Internal functions
    function _updateMevBot(
        address botAddress,
        uint256 extractedValue,
        MevAttackType attackType
    ) internal {
        MevBot storage bot = mevBots[botAddress];
        
        if (bot.firstSeenAt == 0) {
            bot.botAddress = botAddress;
            bot.firstSeenAt = block.timestamp;
            detectedMevBots.push(botAddress);
        }

        bot.totalAttacks++;
        bot.totalExtractedValue += extractedValue;
        bot.lastSeenAt = block.timestamp;
        bot.attackTypes.push(attackType);
    }

    function _updateVictim(address victimAddress, uint256 losses) internal {
        MevVictim storage victim = victims[victimAddress];
        
        if (victim.firstAttackAt == 0) {
            victim.victimAddress = victimAddress;
            victim.firstAttackAt = block.timestamp;
            victimList.push(victimAddress);
        }

        victim.totalLosses += losses;
        victim.attackCount++;
        victim.lastAttackAt = block.timestamp;

        emit VictimIdentified(victimAddress, victim.totalLosses, victim.attackCount);
    }

    function _blockBot(address botAddress) internal {
        blockedBots[botAddress] = true;
        mevBots[botAddress].isBlocked = true;
        
        emit MevBotBlocked(
            botAddress,
            mevBots[botAddress].totalAttacks,
            mevBots[botAddress].totalExtractedValue
        );
    }

    function calculateSeverity(uint256 extractedValue) internal view returns (Severity) {
        if (extractedValue >= 10 ether) return Severity.CRITICAL;
        if (extractedValue >= 1 ether) return Severity.HIGH;
        if (extractedValue >= 0.1 ether) return Severity.MEDIUM;
        return Severity.LOW;
    }

    /**
     * @notice Emergency function to pause contract (modifier can be added)
     */
    function emergencyWithdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}
