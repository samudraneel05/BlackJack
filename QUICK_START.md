# 🚀 Quick Start Guide

## TL;DR - Start Everything in 3 Steps

### Step 1: Start ML API
```powershell
cd ML/api
python app.py
```
**Wait for:** `🔗 API will be available at: http://localhost:5000`

### Step 2: Start Spring Boot
```powershell
cd backend-springboot
mvn spring-boot:run
```
**Wait for:** `🛡️ BOT DETECTION SYSTEM RUNNING`

### Step 3: Start Frontend
```powershell
cd frontend
npm run dev
```
**Open:** http://localhost:5173/live-feed

---

## Or Use the Startup Script

```powershell
.\start-all.ps1
```

This opens all three services in separate terminal windows automatically!

---

## What You Should See

### ✅ ML API (Port 5000)
```
🚀 Starting Bot Detection ML API (Full Stack Architecture)...
📡 Endpoints:
   POST /api/detect - Detect if user is bot
🏗️  Architecture:
   • Random Forest (Supervised)
   • Isolation Forest (Anomaly Detection)
   • Rule-Based Scoring
   • Meta-Model (Learned Stacking)
🔗 API will be available at: http://localhost:5000
```

### ✅ Spring Boot (Port 8080)
```
🛡️  BOT DETECTION SYSTEM RUNNING
📡 WebSocket enabled at: /ws
🤖 ML API integration: ENABLED
Server running on port: 8080
```

### ✅ Frontend (Port 5173)
```
VITE v5.4.21  ready in 500 ms
➜  Local:   http://localhost:5173/
```

Browser shows:
- Green "Real-time" badge (WebSocket connected)
- Live wallet data updating automatically
- ML predictions for each wallet

---

## Quick Health Checks

```powershell
# ML API
curl http://localhost:5000/health

# Backend
curl http://localhost:8080/api/analytics/prices

# Frontend
# Open http://localhost:5173 in browser
```

---

## The Complete Flow

```
Blockchain Event
    ↓
Spring Boot detects new transaction
    ↓
Calls ML API at http://localhost:5000/api/detect
    ↓
ML models predict: HUMAN/GOOD_BOT/BAD_BOT
    ↓
Saves to PostgreSQL database
    ↓
Broadcasts via WebSocket to /topic/bot-detections
    ↓
Frontend receives real-time update
    ↓
UI updates automatically (no refresh needed!)
```

---

## Troubleshooting

**Port already in use?**
```powershell
# Check what's using the port
netstat -ano | findstr :5000
netstat -ano | findstr :8080
netstat -ano | findstr :5173

# Kill process if needed
taskkill /PID <pid> /F
```

**ML API not loading models?**
```powershell
cd ML
pip install scikit-learn joblib numpy
```

**Frontend dependencies missing?**
```powershell
cd frontend
npm install
```

**Backend can't connect to ML API?**
- Make sure ML API is running first
- Check `backend-springboot/.env` has `ML_API_URL=http://localhost:5000`
- Check `ML_API_ENABLED=true`

---

## For More Details

- **Full Setup Guide:** `ML_INTEGRATION_GUIDE.md`
- **Integration Summary:** `ML_INTEGRATION_COMPLETE.md`
- **Main README:** `README.md`

---

**🎉 That's it! Your ML-powered bot detection system with real-time updates is running!**
