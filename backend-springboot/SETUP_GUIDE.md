# Spring Boot Backend Setup Guide

## 📋 Prerequisites

- ✅ Java JDK 17 or higher installed
- ✅ Maven (via wrapper - included in project)
- ✅ PostgreSQL database (Supabase recommended)
- ✅ Infura/Alchemy account for blockchain RPC (free tier works)

---

## 🚀 Quick Start

### **Step 1: Configure Environment Variables**

1. Navigate to the backend directory:
```bash
cd BlackJack/backend-springboot/BlackJack
```

2. The `.env` file has been created with default values. Update it with your credentials:

```bash
# Edit .env file
notepad .env
```

**Required Changes:**
- `SPRING_DATASOURCE_URL` - Your Supabase PostgreSQL connection string
- `SPRING_DATASOURCE_PASSWORD` - Your database password
- `BLOCKCHAIN_CONTRACT_ADDRESS` - Your deployed contract address (if you have one)

**Optional:**
- `BLOCKCHAIN_RPC_URL` - Update if using paid Infura/Alchemy
- `CORS_ALLOWED_ORIGINS` - Add your frontend URLs

---

### **Step 2: Get Supabase Credentials**

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings → Database**
4. Copy the **Connection string** (URI format)
5. Replace `[YOUR-PASSWORD]` with your actual password

**Example:**
```
jdbc:postgresql://db.abcdefghijklmnop.supabase.co:5432/postgres
```

---

### **Step 3: Build the Application**

```bash
.\mvnw.cmd clean install -DskipTests
```

**Expected Output:**
```
[INFO] BUILD SUCCESS
[INFO] Total time: ~8 seconds
```

---

### **Step 4: Run the Application**

```bash
.\mvnw.cmd spring-boot:run
```

**Expected Output:**
```
Started BotDetectionApplication in X seconds
Server running on port 3001
```

---

## ✅ Verify Installation

### **1. Health Check**
Open browser or use curl:
```bash
curl http://localhost:3001/api/health
```

**Expected Response:**
```json
{
  "status": "UP",
  "timestamp": "2025-11-08T01:40:00Z",
  "service": "BlackJack Bot Detection",
  "version": "1.0.0"
}
```

### **2. System Status**
```bash
curl http://localhost:3001/api/status
```

**Expected Response:**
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

### **3. Price Feeds**
```bash
curl http://localhost:3001/api/analytics/prices
```

---

## 🔧 Configuration Files

### **Environment Variables (.env)**
Contains all sensitive configuration:
- Database credentials
- Blockchain RPC URLs
- API keys
- CORS settings

### **application.yml**
Contains application configuration with defaults:
- Server port (3001)
- JPA/Hibernate settings
- Logging configuration
- Bot detection thresholds

---

## 📊 Database Setup

The application will **automatically create tables** on first run using Hibernate DDL Auto.

**Tables Created:**
- `detected_bots` - Bot detection results
- `trades` - Blockchain trades
- `user_analytics` - User statistics
- `price_feeds` - Pyth Network price data

**No manual database setup required!** ✨

---

## 🔍 Testing API Endpoints

### **Check Bot Status**
```bash
curl http://localhost:3001/api/user/0xYourAddress/status
```

### **Get User Trades**
```bash
curl http://localhost:3001/api/user/0xYourAddress/trades
```

### **Get All Detected Bots**
```bash
curl http://localhost:3001/api/analytics/bots/all
```

### **Get System Statistics**
```bash
curl http://localhost:3001/api/analytics/stats
```

---

## 🐛 Troubleshooting

### **Issue: "Cannot connect to database"**
**Solution:**
1. Verify Supabase credentials in `.env`
2. Check if database is running
3. Verify connection string format

### **Issue: "Port 3001 already in use"**
**Solution:**
1. Stop any other service using port 3001
2. Or change port in `application.yml`:
   ```yaml
   server:
     port: 3002
   ```

### **Issue: "Blockchain connection failed"**
**Solution:**
1. Check `BLOCKCHAIN_RPC_URL` in `.env`
2. Verify Infura API key is valid
3. Try using public RPC (slower but works)

### **Issue: Build fails with "No compiler found"**
**Solution:**
Ensure you have JDK 17 (not JRE):
```bash
java -version
```
Should show: `openjdk version "17.x.x"`

---

## 🌐 Frontend Integration

The backend runs on port **3001** by default. Configure your frontend to use:

```javascript
const API_URL = 'http://localhost:3001/api'
```

All API endpoints are available under `/api/` prefix.

---

## 📝 Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection string | `jdbc:postgresql://localhost:5432/blackjack_bot_detection` |
| `SPRING_DATASOURCE_USERNAME` | Database username | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | Database password | `postgres` |
| `BLOCKCHAIN_RPC_URL` | Ethereum RPC endpoint | Sepolia testnet |
| `BLOCKCHAIN_CONTRACT_ADDRESS` | Deployed contract address | `0x00...00` |
| `BLOCKCHAIN_CHAIN_ID` | Chain ID (1=mainnet, 11155111=sepolia) | `11155111` |
| `PYTH_HERMES_ENDPOINT` | Pyth price feed API | `https://hermes.pyth.network` |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins | `http://localhost:5173,http://localhost:3000` |
| `BOT_DETECTION_GOOD_BOT_MIN_SCORE` | Good bot threshold | `60` |
| `BOT_DETECTION_BAD_BOT_MIN_SCORE` | Bad bot threshold | `80` |
| `BOT_DETECTION_LIQUIDITY_THRESHOLD` | Liquidity threshold | `1000` |

---

## 🚀 Production Deployment

### **Railway/Render**

1. Set environment variables in dashboard
2. Connect to GitHub repository
3. Deploy!

### **Heroku**

1. Create `Procfile`:
```
web: java -jar target/bot-detection-1.0.0.jar
```

2. Deploy:
```bash
heroku create your-app-name
git push heroku main
```

---

## 📖 Additional Resources

- **API Documentation**: See `API_DOCUMENTATION.md`
- **Spring Boot Docs**: [spring.io/projects/spring-boot](https://spring.io/projects/spring-boot)
- **Web3j Docs**: [docs.web3j.io](https://docs.web3j.io)

---

## ✅ You're Ready!

Once the application starts successfully, your Spring Boot backend is fully operational! 🎉
