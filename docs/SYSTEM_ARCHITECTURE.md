# System Architecture Analysis

## Current Status Check (as of analysis)

### Spring Boot Backend
- **Running**: YES (PID 11227)
- **Port**: 3001 (redwood-broker)
- **Status**: Listening but experiencing issues

### Frontend
- **Issue**: ERR_CONNECTION_REFUSED to port 3001
- **Expected**: Should proxy requests via Vite

### ML Service (Flask)
- **Port**: 5001
- **Status**: TBD (checking...)

---

## Architecture Overview

```
Frontend (Vite + React) :5173
    ↓ (proxy /api → localhost:3001)
Spring Boot Backend :3001
    ↓ (calls ML service)
Flask ML API :5001
    ↓ (trained models)
ML Models (supervised, isolation forest, meta)
```

---

## Component Analysis

### 1. Frontend Layer
**Location**: `/frontend`
**Tech**: React + TypeScript + Vite
**Key Files**:
- `vite.config.ts` - Proxy configuration
- `src/pages/LiveFeedPage.tsx` - Making failing requests
- `src/lib/apiService.ts` - API client

### 2. Backend Layer (Spring Boot)
**Location**: `/backend-springboot`
**Tech**: Java Spring Boot + PostgreSQL
**Port**: 3001

**Controllers**:
- SystemHealthController
- AnalyticsController  
- UserController
- ScanController

**Services**:
- BotDetectionService (ML-first logic)
- ML

BotDetectionService (HTTP client to Flask)
- PythPriceService (Pyth Network integration)
- TradeService
- BlockchainListenerService

### 3. ML Layer (Python Flask)
**Location**: `/ML`
**Tech**: Python Flask + scikit-learn
**Port**: 5001

**Models**:
- Supervised (Random Forest)
- Isolation Forest (Anomaly)
- Rule-Based
- Meta-Model (Stacking)

---

## Known Issues Found

### Issue 1: Pyth Price Service Blocking
- **File**: `PythPriceService.java`
- **Problem**: @Scheduled task with @Transactional holding DB connections
- **Status**: DISABLED in code but...

### Issue 2: Connection Pool Configuration
- **File**: `application.yml`
- **Problem**: Increased to 20 but still timing out
- **Status**: Needs verification

### Issue 3: Classification Logic
- **File**: `BotDetectionService.java`
- **Problem**: Fixed to use ML predictions
- **Status**: Code changed but not restarted

---

## Analysis Tasks

1. [ ] Check if Spring Boot actually has latest code
2. [ ] Verify Flask ML service is running
3. [ ] Test each endpoint individually
4. [ ] Check database connectivity
5. [ ] Verify CORS configuration
6. [ ] Check async thread pool configuration
7. [ ] Analyze request flow end-to-end

---

*Analysis in progress...*
