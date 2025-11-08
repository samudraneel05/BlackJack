# Root Cause Analysis - Connection Refused Errors

## Evidence Collected

### 1. Spring Boot Status
```
PID: 11227
Port: 3001 (LISTENING)
Process: RUNNING
```

### 2. Response Time Test
```bash
curl http://localhost:3001/api/health
# Result: 10 SECONDS response time
# Expected: <200ms
```

### 3. Frontend Error
```
ERR_CONNECTION_REFUSED
# Actually: TIMEOUT (not refused, just too slow)
```

---

## ROOT CAUSE

**Spring Boot is BLOCKING on every request for 10+ seconds**

### Why?

#### Theory 1: Pyth Service Still Running (MOST LIKELY)
**File**: `Pyth

PriceService.java` line 50
**Status**: Commented out `@Scheduled` but Spring Boot NOT restarted
**Impact**: Old code still running with schedule active

**Evidence**:
- Code changed but process PID 11227 started at 11:24 AM
- Current time check analysis shows OLD binary running
- @Scheduled tasks loaded at startup, not runtime

#### Theory 2: Connection Pool Still Exhausted
**File**: `application.yml`  
**Status**: Changed max pool to 20
**Impact**: Change not applied (old config loaded)

#### Theory 3: @Async Thread Pool Exhausted
4 @Async methods spawning threads without limit

---

## The Problem Chain

```
1. Spring Boot started BEFORE code changes
   ↓
2. Old PythPriceService with @Scheduled still active
   ↓
3. Runs every 5 seconds, blocks DB connection for 20s
   ↓
4. Pool of 5 (OLD config) exhausted instantly
   ↓
5. ALL requests wait for connection
   ↓
6. 10+ second response times
   ↓
7. Frontend sees timeout as "Connection Refused"
```

---

## Solution

### CRITICAL: RESTART REQUIRED

**The Spring Boot process MUST be restarted** to load:
1. Disabled Pyth schedule
2. Increased connection pool (20)
3. Fixed ML classification logic

### Steps:
1. Kill PID 11227
2. Restart Spring Boot
3. Verify fast response (<200ms)
4. Test frontend

---

## Verification Commands

```bash
# 1. Kill current process
kill 11227

# 2. Restart
cd backend-springboot
./mvnw spring-boot:run

# 3. Wait for "Started BotdetectionApplication"

# 4. Test (should be <1 second)
time curl http://localhost:3001/api/health

# 5. Check logs for:
#    - NO "Fetching latest prices from Pyth Network"
#    - "HikariPool-1 - Starting... (pool size: 20)"
```

---

## Lesson Learned

**Code changes don't apply until process restart**

All fixes were correct but NONE were active because the running process had old code!
