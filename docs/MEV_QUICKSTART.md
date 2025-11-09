# 🚀 MEV Detection & Defense - Quick Start Guide

Get your MEV protection system running in 5 minutes!

---

## Prerequisites

- Node.js 16+ and npm
- Java 17+ and Maven
- PostgreSQL database
- MetaMask or similar Web3 wallet

---

## Step 1: Backend Setup (2 minutes)

### 1. Navigate to backend directory
```bash
cd backend-springboot
```

### 2. Configure environment
Create or update `.env`:
```bash
# Database
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/blackjack
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=your_password

# MEV Configuration
MEV_DEFENSE_AUTO_BLOCK_THRESHOLD=90
MEV_DEFENSE_FLASHBOTS_RPC_URL=https://rpc.flashbots.net
MEV_DEFENSE_ENABLE_AUTO_BLOCKING=true
```

### 3. Run database migrations
The MEV tables will be created automatically via Flyway:
- `mev_attacks`
- `mev_bots`
- `mev_victims`

### 4. Start the backend
```bash
./mvnw spring-boot:run
```

Backend will start on: `http://localhost:3001`

**Expected console output:**
```
🔧 Initializing sample MEV attack data...
✅ Initialized 20 sample MEV attacks
📊 MEV Statistics:
   - Total attacks: 20
   - Sandwich attacks: 15
   - Frontrun attacks: 5
```

---

## Step 2: Frontend Setup (2 minutes)

### 1. Navigate to frontend directory
```bash
cd frontend
```

### 2. Install dependencies (if not already done)
```bash
npm install
```

### 3. Configure environment
Create or update `.env`:
```bash
VITE_API_URL=http://localhost:3001
VITE_ENABLE_MEV=true
```

### 4. Start the frontend
```bash
npm run dev
```

Frontend will start on: `http://localhost:5173`

---

## Step 3: Access MEV Dashboard (1 minute)

### 1. Connect your wallet
- Go to `http://localhost:5173`
- Click "Connect Wallet"
- Approve MetaMask connection

### 2. Navigate to MEV Dashboard
- Click **"MEV Protection"** in the sidebar (with shield icon)
- Or go directly to: `http://localhost:5173/mev-dashboard`

### 3. Explore the features
You should see:
- ✅ 20 detected MEV attacks
- ✅ 5 MEV bots tracked
- ✅ 5 victims identified
- ✅ Total extracted value statistics
- ✅ Real-time attack feed

---

## Step 4: Test the API (Optional)

### Test 1: Get MEV Statistics
```bash
curl http://localhost:3001/api/mev/stats
```

Expected response:
```json
{
  "totalAttacks": 20,
  "totalSandwichAttacks": 15,
  "totalFrontrunAttacks": 5,
  "totalExtractedUsd": 25600.00,
  "totalMevBots": 5,
  "blockedBots": 0,
  "totalVictims": 5
}
```

### Test 2: Analyze MEV Risk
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

Expected response:
```json
{
  "riskScore": 65,
  "riskLevel": "HIGH",
  "riskFactors": [
    "Known MEV bot address",
    "Large transaction value - attractive MEV target",
    "Targeting popular DEX - high MEV activity"
  ],
  "recommendedAction": "Use Flashbots Protect RPC and increase slippage tolerance",
  "recommendedSlippage": 0.85,
  "shouldUseFlashbots": true
}
```

### Test 3: Get Recent Attacks
```bash
curl http://localhost:3001/api/mev/attacks/recent?hours=24
```

### Test 4: Block a MEV Bot
```bash
curl -X POST http://localhost:3001/api/mev/defense/block-bot \
  -H "Content-Type: application/json" \
  -d '{
    "botAddress": "0x6b75d8AF000000e20B7a7DDf000Ba900b4009A80",
    "reason": "Repeated sandwich attacks"
  }'
```

---

## Troubleshooting

### Backend won't start
**Issue:** Port 3001 already in use
```bash
# Kill the process using port 3001
lsof -ti:3001 | xargs kill -9
```

**Issue:** Database connection failed
```bash
# Check if PostgreSQL is running
pg_isready

# If not running, start it
brew services start postgresql  # macOS
sudo service postgresql start   # Linux
```

### Frontend won't connect
**Issue:** CORS error
- Verify backend is running on port 3001
- Check `VITE_API_URL` in frontend `.env`

### No MEV data showing
**Issue:** Sample data not initialized
```bash
# Manually trigger data initialization
curl -X POST http://localhost:3001/api/mev/scan/trigger \
  -H "Content-Type: application/json" \
  -d '{"hours": 24}'
```

---

## What's Next?

### For Hackathon Demo:
1. **Show Dashboard** - Real-time MEV statistics and attack feed
2. **Visualize Attack** - Click on sandwich attack to see 3-tx flow
3. **Demo Risk Analysis** - Use API to analyze transaction MEV risk
4. **Auto-Defense** - Show bot blocking and Flashbots integration

### Deploy Smart Contract (Optional):
```bash
# Deploy MEVDetector to Sepolia testnet
npx hardhat run scripts/deploy-mev.js --network sepolia
```

### Integrate with Your DApp:
```javascript
// Check if address is MEV bot before allowing trade
const response = await fetch('http://localhost:3001/api/mev/defense/is-blocked/0x...');
const { isBlocked } = await response.json();

if (isBlocked) {
  alert('This address is blocked for MEV activity');
  return;
}
```

---

## Key Features Enabled

✅ **Sandwich Attack Detection** - Identifies 3-transaction MEV patterns  
✅ **Frontrun Detection** - Detects high gas price manipulation  
✅ **MEV Bot Tracking** - Maintains registry of known MEV bots  
✅ **Victim Analytics** - Tracks users affected by MEV  
✅ **Auto-Blocking** - Blocks bots exceeding risk threshold  
✅ **Flashbots Integration** - Route via private RPC  
✅ **Dynamic Slippage** - Calculate optimal protection  
✅ **Real-time Dashboard** - Monitor attacks as they happen  

---

## Architecture Overview

```
┌──────────────────┐
│   User Browser   │
│  (React + TS)    │
└────────┬─────────┘
         │ HTTP/REST
┌────────▼─────────┐
│  Spring Boot API │
│  Port 3001       │
├──────────────────┤
│ MevDetectionSvc  │
│ MevDefenseSvc    │
└────────┬─────────┘
         │ JDBC
┌────────▼─────────┐
│   PostgreSQL DB  │
│  - mev_attacks   │
│  - mev_bots      │
│  - mev_victims   │
└──────────────────┘
```

---

## Sample Data Included

The system initializes with:
- **15 sandwich attacks** across 5 MEV bots
- **5 frontrun attacks** 
- **5 victim addresses** with varying loss amounts
- Attack severity levels: LOW, MEDIUM, HIGH, CRITICAL
- Time-distributed attacks over 24 hours

This gives you realistic data to demo immediately!

---

## Need Help?

- **API Docs**: Check `MEV_FEATURE_GUIDE.md` for complete endpoint reference
- **Architecture**: See main `README.md` for system overview
- **Issues**: Check backend logs at `backend-springboot/logs/`

---

**You're all set! 🎉 Your MEV Detection & Defense system is ready for demo!**
