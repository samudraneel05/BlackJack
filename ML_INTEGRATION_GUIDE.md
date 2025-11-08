# 🚀 ML-Integrated Bot Detection Setup Guide

This guide will help you set up the complete system with ML model integration.

## Architecture Overview

```
Blockchain Events → Spring Boot → ML API (Flask) → PostgreSQL → WebSocket → Frontend
                                    ↓
                              ML Models (3 + Meta)
```

## Prerequisites

- **Java 17+** (for Spring Boot)
- **Python 3.8+** (for ML API)
- **Node.js 18+** (for frontend)
- **PostgreSQL** (Supabase or local)
- **Maven** (for Spring Boot build)

## Step 1: Start the ML API (Python Flask)

### 1.1 Install Python Dependencies

```bash
cd ML
pip install flask flask-cors numpy scikit-learn joblib
```

### 1.2 Start Flask API

```bash
cd ML/api
python app.py
```

**Expected Output:**
```
🚀 Starting Bot Detection ML API (Full Stack Architecture)...
📡 Endpoints:
   POST /api/detect - Detect if user is bot
   ...
🔗 API will be available at: http://localhost:5000
```

**Verify ML API is Running:**
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "Bot Detection ML API (Full Stack)",
  "supervised_model_loaded": true,
  "isolation_forest_loaded": true,
  "meta_model_loaded": true
}
```

## Step 2: Configure Spring Boot Backend

### 2.1 Update `.env` file

Make sure these variables are set in `backend-springboot/.env`:

```properties
# ML API Configuration
ML_API_URL=http://localhost:5000
ML_API_ENABLED=true

# Database Configuration
SPRING_DATASOURCE_URL=jdbc:postgresql://db.tvexcpitbchabrbwigcc.supabase.co:5432/postgres
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=wbuVR5NG^ebNAE^uwrDK

# Blockchain Configuration
BLOCKCHAIN_RPC_URL=https://sepolia.infura.io/v3/2758fd4e9f4640e2b22cddb3d671ba2e

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 2.2 Install Maven Dependencies

```bash
cd backend-springboot
mvn clean install
```

### 2.3 Start Spring Boot Backend

```bash
mvn spring-boot:run
```

**Expected Output:**
```
🛡️  BOT DETECTION SYSTEM RUNNING
📡 WebSocket enabled at: /ws
🤖 ML API integration: ENABLED
Server running on port: 8080
```

**Verify Backend is Running:**
```bash
curl http://localhost:8080/api/analytics/prices
```

## Step 3: Start the Frontend

### 3.1 Install Frontend Dependencies

```bash
cd frontend
npm install
```

This will install:
- React + TypeScript
- WebSocket libraries (sockjs-client, stompjs)
- UI libraries (TailwindCSS, Lucide icons)

### 3.2 Update Frontend Environment

Make sure `frontend/.env` contains:

```env
VITE_API_URL=http://localhost:8080
VITE_CHAIN_ID=11155111
VITE_CONTRACT_ADDRESS=your_deployed_contract_address
VITE_RPC_URL=https://sepolia.infura.io/v3/2758fd4e9f4640e2b22cddb3d671ba2e
```

### 3.3 Start Frontend Dev Server

```bash
npm run dev
```

**Expected Output:**
```
VITE v5.4.21  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

## Step 4: Verify the Complete Flow

### 4.1 Check All Services are Running

**Terminal 1 - ML API:**
```
python ML/api/app.py
# Should be running on http://localhost:5000
```

**Terminal 2 - Spring Boot:**
```
cd backend-springboot
mvn spring-boot:run
# Should be running on http://localhost:8080
```

**Terminal 3 - Frontend:**
```
cd frontend
npm run dev
# Should be running on http://localhost:5173
```

### 4.2 Test the Integration

**Test ML API directly:**
```bash
curl -X POST http://localhost:5000/api/detect \
  -H "Content-Type: application/json" \
  -d '{
    "tradeData": {
      "user": "0x1234567890123456789012345678901234567890",
      "amount": 100.5,
      "reactionTime": 250,
      "timestamp": 1699420800
    },
    "userTrades": []
  }'
```

Expected response:
```json
{
  "prediction": "HUMAN",
  "confidence": 0.85,
  "botScore": 25,
  "isBot": false,
  ...
}
```

**Test Backend calls ML API:**
```bash
curl http://localhost:8080/api/analytics/activity/recent?limit=10
```

**Open Frontend:**
- Navigate to http://localhost:5173
- Go to "Live Feed" page
- You should see:
  - ✅ Real-time WebSocket connection indicator
  - 🟢 Green "Real-time" badge when WebSocket is connected
  - Live wallet data updating automatically

## Step 5: How It Works

### Data Flow

1. **Blockchain Event Detected**
   - `BlockchainListenerService` polls blockchain every 5 seconds
   - Detects new transactions and creates `Trade` records

2. **ML Analysis Triggered**
   - `BotDetectionService.analyzeWallet()` is called
   - Spring Boot calls `MLBotDetectionService.detectBot()`
   - Sends HTTP POST request to Flask API at `http://localhost:5000/api/detect`

3. **ML Model Processes Request**
   - Flask API receives trade data
   - Extracts 9 features from trade data
   - Runs 3 base models + meta-model:
     - Random Forest (Supervised Learning)
     - Isolation Forest (Anomaly Detection)
     - Rule-Based Scoring
     - Meta-Model (Combines all outputs)
   - Returns prediction: HUMAN/GOOD_BOT/BAD_BOT

4. **Result Stored in Database**
   - Spring Boot saves result to PostgreSQL
   - Classification: HUMAN, GOOD_BOT, BAD_BOT, SUSPICIOUS
   - Bot score, signals, and metadata stored

5. **Real-Time Broadcast**
   - WebSocket event sent to `/topic/bot-detections`
   - All connected frontend clients receive update instantly

6. **Frontend Updates**
   - WebSocket listener receives event
   - UI automatically refreshes with new data
   - No manual page refresh needed!

### WebSocket Connection

**Backend broadcasts to:**
- Topic: `/topic/bot-detections`
- Endpoint: `ws://localhost:8080/ws`

**Frontend subscribes to:**
- Uses SockJS + STOMP protocol
- Automatically reconnects on disconnect
- Shows connection status indicator

## Troubleshooting

### ML API Issues

**Problem:** ML API not starting
```bash
# Check if port 5000 is available
netstat -ano | findstr :5000

# Try different port
python app.py --port 5001
```

**Problem:** Models not loading
```bash
# Check if model files exist
ls ML/models/
# Should see: supervised_model.pkl, isolation_forest.pkl, meta_model.pkl
```

### Spring Boot Issues

**Problem:** Cannot connect to ML API
```bash
# Test ML API connection
curl http://localhost:5000/health

# Check Spring Boot logs
tail -f backend-springboot/logs/spring.log
```

**Problem:** WebSocket not connecting
```bash
# Check if WebSocket dependency is installed
mvn dependency:tree | grep websocket

# Verify CORS settings in .env
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

### Frontend Issues

**Problem:** WebSocket connection failing
- Check browser console for errors
- Verify backend is running on port 8080
- Check VITE_API_URL in frontend/.env

**Problem:** No data showing
- Check backend API: http://localhost:8080/api/analytics/activity/recent?limit=10
- Verify database has data
- Check browser console for API errors

## Performance Optimization

### ML API Performance
- Models are loaded once at startup (cached in memory)
- Prediction time: ~10-50ms per request
- Can handle 100+ requests/second

### Spring Boot Performance
- Async processing for bot analysis
- Connection pooling for ML API calls
- WebSocket for efficient real-time updates

### Frontend Performance
- WebSocket reduces polling overhead
- Only fetches full data every 5 seconds as backup
- Real-time updates via WebSocket are instant

## Next Steps

1. **Train ML Models with Real Data**
   ```bash
   curl -X POST http://localhost:5000/api/train/supervised \
     -H "Content-Type: application/json" \
     -d @training_data.json
   ```

2. **Deploy to Production**
   - Update ML_API_URL in .env to production URL
   - Configure CORS for production domain
   - Use WSS (WebSocket Secure) for production

3. **Monitor System**
   - Check ML API health: http://localhost:5000/health
   - Monitor Spring Boot metrics: http://localhost:8080/actuator/health
   - View live feed: http://localhost:5173/live-feed

## Testing the Complete Flow

### Simulate a Bot Detection

1. **Generate Synthetic Trade:**
   ```bash
   # This will trigger the blockchain listener
   # Which will call ML API
   # Which will broadcast via WebSocket
   ```

2. **Watch Real-Time Update:**
   - Open http://localhost:5173/live-feed
   - Watch for WebSocket event in browser console
   - See new detection appear instantly without page refresh

### Verify ML Integration

Check Spring Boot logs:
```
INFO  - Calling ML API: http://localhost:5000/api/detect for wallet: 0x123...
INFO  - ML API response for 0x123...: prediction=GOOD_BOT, confidence=0.92, botScore=45
INFO  - Broadcasted bot detection event for wallet: 0x123...
```

Check Frontend console:
```
🔌 Connecting to WebSocket: http://localhost:8080/ws
✅ WebSocket connected
📡 Received bot detection event: { walletAddress: "0x123...", category: "GOOD_BOT", ... }
```

---

**🎉 Congratulations!** Your ML-integrated bot detection system is now running with real-time updates!
