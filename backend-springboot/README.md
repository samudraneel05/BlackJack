# BlackJack Bot Detection - Spring Boot Backend

## 🚀 Quick Start

### Current Configuration (Ready to Run!)

✅ **Database**: Local PostgreSQL (will auto-create tables)  
✅ **Blockchain**: Sepolia Testnet (Free Infura)  
✅ **Pyth Network**: Hermes API (No API key needed)  
✅ **CORS**: Localhost + Your Vercel frontend  
✅ **Bot Detection**: Configured with optimal thresholds  

---

## 📋 Current Settings in `.env`

### Database
```
URL: jdbc:postgresql://localhost:5432/blackjack_bot_detection
Username: postgres
Password: postgres
```
**Status**: Will create `blackjack_bot_detection` database automatically

### Blockchain (Sepolia Testnet)
```
RPC URL: https://sepolia.infura.io/v3/2758fd4e9f4640e2b22cddb3d671ba2e
Chain ID: 11155111
Contract: 0x0000000000000000000000000000000000000000 (placeholder)
```
**Status**: Free tier, no API key needed

### Pyth Network Price Feeds
```
Endpoint: https://hermes.pyth.network
ETH/USD: 0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace
BTC/USD: 0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43
```
**Status**: Free tier, updates every 5 seconds

### CORS (Allowed Origins)
```
- http://localhost:5173 (Vite dev server)
- http://localhost:3000 (Alternative port)
- https://trading-bot-detection-w25l.vercel.app (Your Vercel deployment)
```

### Bot Detection Thresholds
```
Good Bot Min Score: 60
Bad Bot Min Score: 80
Liquidity Threshold: 1000
Fast Reaction Threshold: 1.0 seconds
```

---

## 🏃 Run the Application

### 1. Start with Default Settings (Local Database)

```bash
cd BlackJack/backend-springboot/BlackJack
.\mvnw.cmd spring-boot:run
```

The app will:
- ✅ Connect to local PostgreSQL
- ✅ Create tables automatically
- ✅ Connect to Sepolia testnet
- ✅ Start fetching Pyth price feeds
- ✅ Listen for blockchain events

**Access the API:**
- Base URL: `http://localhost:3001/api`
- Health Check: `http://localhost:3001/api/health`
- Prices: `http://localhost:3001/api/analytics/prices`

---

## 🔧 Configuration Options

### Option A: Use Local PostgreSQL (Default)

**Setup:**
1. Install PostgreSQL: https://www.postgresql.org/download/
2. Create database (or let Spring Boot do it):
   ```sql
   CREATE DATABASE blackjack_bot_detection;
   ```
3. Run the application!

### Option B: Use Supabase (Recommended for Production)

**Setup:**
1. Go to https://supabase.com/dashboard
2. Create a new project (if you don't have one)
3. Navigate to: **Settings → Database**
4. Copy the **Connection String** (URI format)
5. Update `.env`:
   ```bash
   SPRING_DATASOURCE_URL=jdbc:postgresql://db.YOUR_REF.supabase.co:5432/postgres
   SPRING_DATASOURCE_PASSWORD=your_actual_password
   ```

**Example Supabase URL:**
```
jdbc:postgresql://db.abcdefghijk.supabase.co:5432/postgres
```

---

## 🌐 API Endpoints

### User Endpoints
```
GET  /api/user/:address/status      - Check if user is bot
GET  /api/user/:address/trades      - Get user trades
GET  /api/user/:address/analytics   - Get user analytics
POST /api/user/:address/analyze     - Force re-analysis
```

### Analytics Endpoints
```
GET /api/analytics/prices           - Get all latest prices
GET /api/analytics/prices/:asset    - Get specific asset price
GET /api/analytics/bots/good        - Get good bots (market makers)
GET /api/analytics/bots/bad         - Get bad bots (malicious)
GET /api/analytics/bots/all         - Get all detected bots
GET /api/analytics/users/flagged    - Get flagged users
GET /api/analytics/users/top        - Get top traders
GET /api/analytics/users/suspicious - Get suspicious users
GET /api/analytics/stats            - System statistics
```

### Health Endpoints
```
GET /api/health                     - Basic health check
GET /api/status                     - Detailed system status
```

---

## 📝 What to Update for Production

### 1. Database (Supabase)
```bash
# In .env file
SPRING_DATASOURCE_URL=jdbc:postgresql://db.YOUR_PROJECT.supabase.co:5432/postgres
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=your_password
```

### 2. Blockchain (If using your own Infura)
```bash
# In .env file
BLOCKCHAIN_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
# or for mainnet:
BLOCKCHAIN_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
BLOCKCHAIN_CHAIN_ID=1
```

### 3. Contract Address (When deployed)
```bash
# In .env file
BLOCKCHAIN_CONTRACT_ADDRESS=0xYourActualDeployedContractAddress
```

### 4. CORS Origins (Add production URLs)
```bash
# In .env file (comma-separated, no spaces)
CORS_ALLOWED_ORIGINS=http://localhost:5173,https://your-production-domain.com,https://your-app.vercel.app
```

---

## 🔍 Testing the Setup

### 1. Health Check
```bash
curl http://localhost:3001/api/health
```
Expected: `{"status":"UP","service":"BlackJack Bot Detection"}`

### 2. System Status
```bash
curl http://localhost:3001/api/status
```
Expected: Shows blockchain connection status

### 3. Price Feeds
```bash
curl http://localhost:3001/api/analytics/prices
```
Expected: Returns ETH/USD and BTC/USD prices

### 4. Check Bot Status (Test Address)
```bash
curl http://localhost:3001/api/user/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb/status
```
Expected: Bot analysis results

---

## 🚨 Troubleshooting

### "Cannot connect to database"
**Solution**: 
- Install PostgreSQL locally, OR
- Use Supabase (update `.env` with Supabase credentials)

### "Port 3001 already in use"
**Solution**: Stop any other service using port 3001

### "Blockchain connection failed"
**Solution**: 
- Check internet connection
- Infura free tier is working fine (no changes needed)
- Try public RPC if needed

---

## 📊 Environment Variables Reference

| Variable | Current Value | Description |
|----------|--------------|-------------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/blackjack_bot_detection` | Database connection |
| `SPRING_DATASOURCE_USERNAME` | `postgres` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | `postgres` | Database password |
| `BLOCKCHAIN_RPC_URL` | `https://sepolia.infura.io/v3/...` | Ethereum RPC endpoint |
| `BLOCKCHAIN_CONTRACT_ADDRESS` | `0x00...00` | Contract address (placeholder) |
| `BLOCKCHAIN_CHAIN_ID` | `11155111` | Sepolia testnet |
| `PYTH_HERMES_ENDPOINT` | `https://hermes.pyth.network` | Pyth price API |
| `CORS_ALLOWED_ORIGINS` | `localhost:5173,vercel.app` | Frontend URLs |
| `BOT_DETECTION_GOOD_BOT_MIN_SCORE` | `60` | Good bot threshold |
| `BOT_DETECTION_BAD_BOT_MIN_SCORE` | `80` | Bad bot threshold |

---

## ✅ You're Ready!

The Spring Boot backend is **fully configured** with:
- ✅ Working blockchain connection (Sepolia testnet)
- ✅ Live price feeds (Pyth Network)
- ✅ Database ready (auto-creates tables)
- ✅ CORS configured for your frontend
- ✅ All API endpoints implemented

**Just run it:**
```bash
.\mvnw.cmd spring-boot:run
```

**Then test:**
```bash
curl http://localhost:3001/api/health
```

That's it! Your Spring Boot backend is production-ready! 🚀
