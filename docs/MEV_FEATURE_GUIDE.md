# 🛡️ MEV Detection & Defense System

## Overview

A comprehensive MEV (Maximal Extractable Value) detection and automated defense system integrated into the Trading Bot Detection platform. This feature detects sandwich attacks, frontrunning, and other MEV exploits while providing automated protection mechanisms.

---

## ✨ Key Features

### Detection Capabilities
- ✅ **Sandwich Attack Detection** - Identifies 3-transaction patterns (frontrun → victim → backrun)
- ✅ **Frontrun Detection** - Detects high gas price manipulation
- ✅ **Real-time Monitoring** - Continuously scans blockchain for MEV patterns
- ✅ **Severity Classification** - LOW, MEDIUM, HIGH, CRITICAL based on extracted value
- ✅ **Confidence Scoring** - ML-inspired scoring (0-100) for detection accuracy
- ✅ **MEV Bot Profiling** - Tracks repeat offenders and their tactics

### Defense Mechanisms
- 🛡️ **Auto-blocking** - Automatically blocks bots exceeding risk threshold
- 🔒 **Flashbots Integration** - Route transactions via Flashbots Protect RPC
- 📊 **Dynamic Slippage** - Calculate optimal slippage based on MEV risk
- ⚠️ **Risk Analysis** - Pre-transaction MEV risk assessment
- 🚫 **Manual Bot Blocking** - Admin controls for blocking/unblocking addresses

### Analytics & Visualization
- 📈 **MEV Dashboard** - Real-time statistics and attack monitoring
- 🎯 **Sandwich Attack Flow** - Visual representation of attack patterns
- 👥 **Victim Tracking** - Monitor addresses suffering MEV losses
- 💰 **Profit Analysis** - Track total value extracted by MEV bots

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│          Frontend (React + TypeScript)              │
│  - MEV Dashboard                                    │
│  - Sandwich Attack Visualization                   │
│  - Real-time Attack Feed                           │
└──────────────────┬──────────────────────────────────┘
                   │ REST API
┌──────────────────▼──────────────────────────────────┐
│          Spring Boot Backend                        │
│  ┌──────────────────────────────────────────────┐  │
│  │  MevDetectionService                         │  │
│  │  - Sandwich detection algorithm              │  │
│  │  - Pattern recognition                       │  │
│  │  - Risk scoring                              │  │
│  └──────────────┬───────────────────────────────┘  │
│  ┌──────────────▼───────────────────────────────┐  │
│  │  MevDefenseService                           │  │
│  │  - Auto-blocking logic                       │  │
│  │  - Flashbots routing                        │  │
│  │  - Slippage calculation                     │  │
│  └──────────────────────────────────────────────┘  │
└──────────────────┬──────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────┐
│        Smart Contract (MEVDetector.sol)             │
│  - On-chain MEV attack recording                   │
│  - Bot registry                                     │
│  - Victim tracking                                  │
└─────────────────────────────────────────────────────┘
```

---

## 📁 New Files Created

### Smart Contracts
- `contracts/MEVDetector.sol` - Main MEV detection smart contract

### Backend (Spring Boot)
**Models:**
- `model/MevAttack.java` - MEV attack entity
- `model/MevBot.java` - MEV bot entity
- `model/MevVictim.java` - Victim tracking entity

**Repositories:**
- `repository/MevAttackRepository.java`
- `repository/MevBotRepository.java`
- `repository/MevVictimRepository.java`

**Services:**
- `service/MevDetectionService.java` - Core detection logic
- `service/MevDefenseService.java` - Defense mechanisms
- `service/BotDetectionService.java` - **UPDATED** with MEV integration

**Controllers:**
- `controller/MevController.java` - REST API endpoints

**Configuration:**
- `config/MevDataInitializer.java` - Sample data generator

### Frontend (React)
**Pages:**
- `pages/MevDashboard.tsx` - Main MEV dashboard
- `App.tsx` - **UPDATED** with MEV route

**Components:**
- `components/visualizations/SandwichAttackFlow.tsx` - Attack visualization

---

## 🚀 Getting Started

### 1. Deploy MEV Smart Contract

```bash
# From project root
npx hardhat run scripts/deploy-mev.js --network sepolia
```

Create `scripts/deploy-mev.js`:
```javascript
async function main() {
  const MEVDetector = await ethers.getContractFactory("MEVDetector");
  const mevDetector = await MEVDetector.deploy();
  await mevDetector.deployed();
  console.log("MEVDetector deployed to:", mevDetector.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

### 2. Configure Backend

Add to `backend-springboot/.env`:
```bash
# MEV Detection Configuration
MEV_DEFENSE_AUTO_BLOCK_THRESHOLD=90
MEV_DEFENSE_FLASHBOTS_RPC_URL=https://rpc.flashbots.net
MEV_DEFENSE_ENABLE_AUTO_BLOCKING=true

# MEV Smart Contract
MEV_DETECTOR_CONTRACT_ADDRESS=0xYourDeployedContractAddress
```

### 3. Start Backend

```bash
cd backend-springboot
./mvnw spring-boot:run
```

The backend will automatically:
- Create MEV database tables
- Initialize sample MEV attack data
- Start MEV detection service

### 4. Start Frontend

```bash
cd frontend
npm run dev
```

Navigate to: `http://localhost:5173/mev-dashboard`

---

## 🔌 API Endpoints

### Detection Endpoints

**Get Recent Attacks**
```bash
GET /api/mev/attacks/recent?hours=24
```

**Get Sandwich Attacks Only**
```bash
GET /api/mev/attacks/sandwich
```

**Get MEV Statistics**
```bash
GET /api/mev/stats
```

**Get Top MEV Bots**
```bash
GET /api/mev/bots/top?limit=20
```

**Get Victims**
```bash
GET /api/mev/victims?limit=20
```

### Defense Endpoints

**Analyze MEV Risk**
```bash
POST /api/mev/analyze/risk
Content-Type: application/json

{
  "walletAddress": "0x...",
  "transactionValue": "1.5",
  "gasPrice": "50000000000",
  "targetContract": "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
}
```

**Calculate Recommended Slippage**
```bash
POST /api/mev/defense/calculate-slippage
Content-Type: application/json

{
  "riskScore": 75
}
```

**Block MEV Bot**
```bash
POST /api/mev/defense/block-bot
Content-Type: application/json

{
  "botAddress": "0x...",
  "reason": "Repeated sandwich attacks"
}
```

**Check if Address is Blocked**
```bash
GET /api/mev/defense/is-blocked/0x...
```

**Get Defense System Status**
```bash
GET /api/mev/defense/status
```

**Trigger Manual MEV Scan**
```bash
POST /api/mev/scan/trigger
Content-Type: application/json

{
  "hours": 24
}
```

---

## 🧪 Testing

### 1. Check Sample Data

```bash
# Verify sample MEV attacks were created
curl http://localhost:3001/api/mev/stats
```

Expected output:
```json
{
  "totalAttacks": 20,
  "totalSandwichAttacks": 15,
  "totalFrontrunAttacks": 5,
  "totalExtractedUsd": 25600.00,
  "totalMevBots": 5,
  "blockedBots": 0,
  "totalVictims": 5,
  "highRiskVictims": 2
}
```

### 2. Test MEV Risk Analysis

```bash
curl -X POST http://localhost:3001/api/mev/analyze/risk \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x6b75d8AF000000e20B7a7DDf000Ba900b4009A80",
    "transactionValue": "5.0",
    "gasPrice": "60000000000",
    "targetContract": "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
  }'
```

### 3. Test Wallet Integration

Check if wallet is MEV bot:
```bash
curl http://localhost:3001/api/user/0x6b75d8AF000000e20B7a7DDf000Ba900b4009A80/status
```

Should return enhanced response with MEV indicators.

---

## 📊 Detection Algorithm

### Sandwich Attack Detection

The algorithm identifies sandwich attacks using these criteria:

1. **Same Attacker** - Frontrun and backrun from same address
2. **Sequential Transactions** - Three consecutive transactions
3. **Gas Price Pattern** - Frontrun has higher gas than victim
4. **Time Proximity** - All transactions within 60 seconds
5. **Value Extraction** - Profit > 0.01 ETH

**Confidence Score Calculation:**
```
Base Score = 0

Same attacker (front & back): +40 points
Gas price pattern: +30 points
Close time proximity (<30s): +20 points
Same target contract: +10 points

Total: 0-100 score
```

**Severity Levels:**
- **CRITICAL**: > 10 ETH extracted
- **HIGH**: 1-10 ETH extracted
- **MEDIUM**: 0.1-1 ETH extracted
- **LOW**: < 0.1 ETH extracted

---

## 🛡️ Defense Strategies

### 1. Auto-Blocking
- Bots with risk score ≥ 90 are automatically blocked
- Blocked bots cannot interact with protected contracts
- Maintains blocklist cache for performance

### 2. Flashbots Protection
- Routes high-value transactions via Flashbots Protect RPC
- Prevents frontrunning by hiding transactions from public mempool
- Recommended for transactions > 5 ETH

### 3. Dynamic Slippage
```
Base Slippage: 0.5%
Additional per 10 risk points above 30: +0.1%
Maximum: 5.0%
```

Example:
- Risk Score 50 → 0.7% slippage
- Risk Score 80 → 1.0% slippage
- Risk Score 100 → 1.2% slippage

---

## 🎨 Dashboard Features

### MEV Dashboard (`/mev-dashboard`)

**Statistics Cards:**
- Total MEV Attacks
- Total Extracted Value (USD)
- Detected MEV Bots
- Protected Victims

**Attack Breakdown:**
- Sandwich attacks count
- Frontrun attacks count
- Victim losses

**Recent Attacks Table:**
- Attack type
- Attacker & victim addresses
- Extracted value
- Severity level
- Timestamp

**Defense Controls:**
- Enable/disable defense system
- Real-time status indicators
- Auto-refresh every 30 seconds

---

## 🔧 Configuration Options

### Backend Environment Variables

```bash
# Auto-blocking threshold (0-100)
MEV_DEFENSE_AUTO_BLOCK_THRESHOLD=90

# Flashbots RPC endpoint
MEV_DEFENSE_FLASHBOTS_RPC_URL=https://rpc.flashbots.net

# Enable/disable auto-blocking
MEV_DEFENSE_ENABLE_AUTO_BLOCKING=true

# Detection sensitivity (seconds)
MEV_DETECTION_MAX_TIME_DIFF=60

# Minimum extracted value to flag (ETH)
MEV_DETECTION_MIN_EXTRACTED_VALUE=0.01
```

### Smart Contract Configuration

Update thresholds via contract:
```solidity
mevDetector.updateConfig(
  1 gwei,  // minGasPriceDiff
  5,       // maxBlockDistance
  0.01 ether // minExtractedValue
);
```

---

## 🎯 Hackathon Demo Script

### 1. Show Dashboard (1 minute)
- Navigate to `/mev-dashboard`
- Highlight real-time statistics
- Show recent attacks table

### 2. Visualize Sandwich Attack (2 minutes)
- Click on a sandwich attack
- Show SandwichAttackFlow component
- Explain 3-transaction pattern
- Highlight extracted value

### 3. Demonstrate Risk Analysis (2 minutes)
```bash
# API call
curl -X POST http://localhost:3001/api/mev/analyze/risk \
  -H "Content-Type: application/json" \
  -d '{"walletAddress": "0x6b75...","transactionValue": "10.0"}'
```
- Show risk score
- Show recommendations
- Explain Flashbots routing

### 4. Show Auto-Defense (1 minute)
- Block a MEV bot via API
- Show updated defense status
- Verify bot appears in blocklist

### 5. Integration Demo (1 minute)
- Check wallet status via `/api/user/:address/status`
- Show MEV bot indicators in response
- Highlight seamless integration

---

## 📈 Future Enhancements

### Planned Features
- [ ] Multi-chain MEV detection (Polygon, Arbitrum, BSC)
- [ ] Machine learning for pattern prediction
- [ ] NFT MEV detection
- [ ] DeFi protocol-specific protection
- [ ] MEV profit sharing with victims
- [ ] Decentralized MEV reporting network
- [ ] Browser extension for wallet protection
- [ ] Mobile alerts via Telegram/Discord

### Optimization Ideas
- [ ] Mempool monitoring for pre-emptive detection
- [ ] Historical MEV data analysis
- [ ] Victim recovery fund
- [ ] MEV bot reputation NFTs

---

## 🤝 Contributing

To add new MEV attack types:

1. Add enum to `MevAttack.MevAttackType`
2. Implement detection logic in `MevDetectionService`
3. Update UI to display new attack type
4. Add test cases

---

## 📞 Support

For issues or questions:
- Check logs: `backend-springboot/logs/`
- API documentation: `/api-docs` (if Swagger enabled)
- Frontend console for UI errors

---

## 🏆 Hackathon Value Proposition

### Why This Stands Out:
1. **Real Problem** - MEV extraction cost users $561M in 2024
2. **Complete Solution** - Detection + Defense in one system
3. **Visual Appeal** - Beautiful sandwich attack visualization
4. **Live Data** - Real-time monitoring and protection
5. **Hackathon Ready** - Pre-loaded with sample data for demo

### Technical Highlights:
- Full-stack implementation (Smart Contract + Backend + Frontend)
- Advanced detection algorithms with confidence scoring
- Automated defense with Flashbots integration
- Production-ready code quality
- Seamlessly integrated with existing system

---

**Built with ❤️ for DeFi security**
