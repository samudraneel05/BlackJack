# BlackJack Bot Detection - REST API Documentation

## Base URL
```
http://localhost:3001/api
```

---

## 📋 User Endpoints

### 1. Check Bot Status
**GET** `/user/:address/status`

Check if a wallet address is a bot.

**Parameters:**
- `address` (path) - Ethereum wallet address

**Response:**
```json
{
  "walletAddress": "0x123...",
  "isBot": true,
  "botScore": 85,
  "category": "BAD_BOT",
  "botType": "Automated Trader",
  "riskLevel": "HIGH",
  "reason": "Malicious bot detected with suspicious trading patterns",
  "signals": [
    "Fast reaction time: 0.5s",
    "High trading pattern consistency: 90%",
    "24/7 trading activity: 22 unique hours"
  ],
  "liquidityProvided": 5000.50,
  "isFlagged": true,
  "flaggedOnChain": false,
  "detectedAt": "2025-11-08T01:30:00",
  "tradeCount": 150
}
```

---

### 2. Get User Trades
**GET** `/user/:address/trades`

Get all trades for a wallet address.

**Parameters:**
- `address` (path) - Ethereum wallet address

**Response:**
```json
{
  "address": "0x123...",
  "totalCount": 150,
  "trades": [
    {
      "id": 1,
      "walletAddress": "0x123...",
      "transactionHash": "0xabc...",
      "blockNumber": 12345678,
      "amount": 1.5,
      "tokenIn": "0xeth...",
      "tokenOut": "0xusdc...",
      "timestamp": "2025-11-08T01:30:00",
      "gasPrice": 50.0,
      "gasUsed": 21000
    }
  ]
}
```

---

### 3. Get User Analytics
**GET** `/user/:address/analytics`

Get aggregated analytics for a wallet.

**Parameters:**
- `address` (path) - Ethereum wallet address

**Response:**
```json
{
  "walletAddress": "0x123...",
  "totalTrades": 150,
  "botScore": 85,
  "category": "BAD_BOT",
  "isFlagged": true,
  "avgInterval": 120.5,
  "uniqueHoursTraded": 22,
  "firstTrade": "2025-10-01T10:00:00",
  "lastTrade": "2025-11-08T01:30:00",
  "lastAnalyzed": "2025-11-08T01:35:00"
}
```

---

### 4. Force Re-analysis
**POST** `/user/:address/analyze`

Force a fresh bot detection analysis.

**Parameters:**
- `address` (path) - Ethereum wallet address

**Response:** Same as `/user/:address/status`

---

## 📊 Analytics Endpoints

### 1. Get All Prices
**GET** `/analytics/prices`

Get latest prices for all supported cryptocurrencies.

**Response:**
```json
{
  "success": true,
  "timestamp": "2025-11-08T01:40:00Z",
  "prices": [
    {
      "symbol": "ETH/USD",
      "priceId": "0xff61491...",
      "price": 2500.50,
      "confidence": 1.25,
      "expo": -8,
      "publishTime": "2025-11-08T01:39:55Z",
      "formattedPrice": "$2500.50"
    },
    {
      "symbol": "BTC/USD",
      "priceId": "0xe62df...",
      "price": 45000.00,
      "confidence": 25.00,
      "expo": -8,
      "publishTime": "2025-11-08T01:39:55Z",
      "formattedPrice": "$45000.00"
    }
  ]
}
```

---

### 2. Get Price by Asset
**GET** `/analytics/prices/:asset`

Get latest price for a specific asset.

**Parameters:**
- `asset` (path) - Asset symbol (e.g., "eth", "btc")

**Response:**
```json
{
  "success": true,
  "asset": "eth",
  "price": {
    "symbol": "ETH/USD",
    "priceId": "0xff61491...",
    "price": 2500.50,
    "confidence": 1.25,
    "expo": -8,
    "publishTime": "2025-11-08T01:39:55Z",
    "formattedPrice": "$2500.50"
  }
}
```

---

### 3. Get Good Bots
**GET** `/analytics/bots/good`

Get all detected good bots (market makers, arbitrage bots).

**Response:**
```json
{
  "success": true,
  "count": 25,
  "bots": [
    {
      "walletAddress": "0xgood...",
      "isBot": true,
      "botScore": 65,
      "category": "GOOD_BOT",
      "botType": "Market Maker",
      "riskLevel": "LOW",
      "reason": "Automated trading bot providing liquidity",
      "signals": ["High trading pattern consistency: 85%"],
      "liquidityProvided": 10000.00,
      "isFlagged": false,
      "flaggedOnChain": false,
      "detectedAt": "2025-11-08T01:00:00"
    }
  ]
}
```

---

### 4. Get Bad Bots
**GET** `/analytics/bots/bad`

Get all detected bad bots (malicious).

**Response:**
```json
{
  "success": true,
  "count": 10,
  "bots": [
    {
      "walletAddress": "0xbad...",
      "isBot": true,
      "botScore": 95,
      "category": "BAD_BOT",
      "botType": "Automated Trader",
      "riskLevel": "CRITICAL",
      "reason": "Malicious bot detected with suspicious trading patterns",
      "signals": [
        "Fast reaction time: 0.3s",
        "24/7 trading activity: 23 unique hours"
      ],
      "liquidityProvided": 0,
      "isFlagged": true,
      "flaggedOnChain": false,
      "detectedAt": "2025-11-08T01:20:00"
    }
  ]
}
```

---

### 5. Get All Bots
**GET** `/analytics/bots/all`

Get all detected bots with optional category filter.

**Query Parameters:**
- `category` (optional) - Filter by category: GOOD_BOT, BAD_BOT, SUSPICIOUS, HUMAN

**Response:** Same structure as good/bad bots endpoints

---

### 6. Get Flagged Users
**GET** `/analytics/users/flagged`

Get all flagged users.

**Response:**
```json
{
  "success": true,
  "count": 15,
  "users": [
    {
      "walletAddress": "0xflagged...",
      "totalTrades": 200,
      "botScore": 90,
      "category": "BAD_BOT",
      "isFlagged": true,
      "avgInterval": 60.0,
      "uniqueHoursTraded": 23,
      "firstTrade": "2025-10-15T10:00:00",
      "lastTrade": "2025-11-08T01:30:00",
      "lastAnalyzed": "2025-11-08T01:35:00"
    }
  ]
}
```

---

### 7. Get Top Traders
**GET** `/analytics/users/top`

Get top traders by trade count.

**Query Parameters:**
- `limit` (optional, default: 10) - Number of results

**Response:** Same structure as flagged users

---

### 8. Get Suspicious Users
**GET** `/analytics/users/suspicious`

Get users with high bot scores but not yet flagged.

**Response:** Same structure as flagged users

---

### 9. Get System Stats
**GET** `/analytics/stats`

Get overall system statistics.

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalGoodBots": 25,
    "totalBadBots": 10,
    "totalFlaggedUsers": 15,
    "timestamp": "2025-11-08T01:40:00Z"
  }
}
```

---

## 🏥 Health Endpoints

### 1. Basic Health Check
**GET** `/health`

Simple health check endpoint.

**Response:**
```json
{
  "status": "UP",
  "timestamp": "2025-11-08T01:40:00Z",
  "service": "BlackJack Bot Detection",
  "version": "1.0.0"
}
```

---

### 2. Detailed System Status
**GET** `/status`

Detailed system status including blockchain connection.

**Response:**
```json
{
  "status": "UP",
  "blockchain": {
    "connected": true,
    "status": "CONNECTED"
  },
  "timestamp": "2025-11-08T01:40:00Z"
}
```

---

## 🔢 Bot Categories

- **GOOD_BOT**: Score 60-79 with liquidity ≥ 1000 (Market Makers, Arbitrage Bots)
- **BAD_BOT**: Score ≥ 80 (Malicious, manipulative)
- **SUSPICIOUS**: Score 60-79 with liquidity < 1000 (Needs analysis)
- **HUMAN**: Score < 60 (Normal traders)

---

## 🚨 Risk Levels

- **CRITICAL**: Score ≥ 95
- **HIGH**: Score 90-94
- **MEDIUM**: Score 80-89
- **LOW**: Score 60-79
- **NONE**: Score < 60

---

## 🔍 Detection Signals

Bot detection analyzes:
1. **Reaction Time**: Fast responses (<1s) indicate automation
2. **Trading Pattern Consistency**: High consistency suggests bots
3. **Precision Trading**: Frequent round numbers
4. **24/7 Activity**: Trading across many unique hours
5. **Multi-Pool Monitoring**: (Future feature)

---

## 🛠️ Configuration

Default values (configurable in `application.yml`):
- **Good Bot Min Score**: 60
- **Bad Bot Min Score**: 80
- **Liquidity Threshold**: 1000
- **Fast Reaction Threshold**: 1.0s
- **Server Port**: 3001

---

## 📝 Notes

- All endpoints support CORS with `*` origin
- Blockchain listener runs every 5 seconds
- Price feeds update every 5 seconds
- Analysis is triggered automatically on new trades
- Manual re-analysis available via POST `/user/:address/analyze`
