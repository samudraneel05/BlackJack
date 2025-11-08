# Spring Boot Restart Instructions

## Why Restart Needed

The running Spring Boot instance (PID 11227) is using OLD code from before all the fixes were applied:
- Pyth schedule still active (blocking)
- Connection pool still 5 (old config)
- ML classification logic still broken

## How to Restart

### Method 1: In the Terminal Running Spring Boot

```bash
# Press Ctrl+C to stop
# Then restart:
./mvnw spring-boot:run
```

### Method 2: Kill and Restart

```bash
# Kill the process
kill 11227

# Navigate to backend
cd /Users/samudraneelsarkar/Downloads/GitHub/Blackjack/backend-springboot

# Restart
./mvnw spring-boot:run
```

---

## What to Look For After Restart

### ✅ SUCCESS Indicators

1. **Startup Logs**:
```
HikariPool-1 - Starting...
HikariPool-1 - Added connection (pool size: 20)  ← Should be 20!
Started BotdetectionApplication in ~15 seconds
```

2. **NO Pyth Fetching**:
```
# Should NOT see:
"Fetching latest prices from Pyth Network"
```

3. **Fast Responses**:
```bash
time curl http://localhost:3001/api/health
# Should complete in <1 second
```

4. **ML Classification Working**:
```
✅ Using ML classification for 0x...: BAD_BOT (signal: ML: BAD_BOT (100%))
```

---

### ❌ FAILURE Indicators

1. **Still Slow** (>5 seconds):
   - Pyth still running somehow
   - Check code compilation

2. **Connection Pool Errors**:
   - Config not loaded
   - Check application.yml

3. **Compilation Errors**:
   - Syntax errors in changes
   - Need to fix and retry

---

## After Successful Restart

### Test Commands

```bash
# 1. Health check (should be instant)
curl http://localhost:3001/api/health

# 2. Test analytics
curl "http://localhost:3001/api/analytics/activity/recent?limit=10"

# 3. Test ML health
curl http://localhost:3001/api/health/ml
```

### Frontend Should Work

1. Refresh browser
2. No more "Connection Refused"
3. Live Feed loads data
4. Dashboards populate
5. Bot classifications show correctly (BAD_BOT not all HUMAN)

---

## If Still Having Issues

Check these files match the fixes:

1. `PythPriceService.java` line 50:
```java
// @Scheduled(fixedDelay = 5000)  // DISABLED
```

2. `application.yml` line 18:
```yaml
maximum-pool-size: 20  # Not 5
```

3. `BotDetectionService.java` lines 162-177:
```java
if (hasMLPrediction) {
    // Uses ML category
}
```
