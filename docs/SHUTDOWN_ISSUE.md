# Spring Boot Shutdown Issue

## What Happened

Spring Boot started successfully but shut down after 13 minutes with:
```
EntityManagerFactory is closed
```

## Root Cause

The **BlockchainListenerService** is shutting down the application.

### Why?

**File**: `BlockchainListenerService.java`
**Method**: `listenToNewBlocks()` - Runs every 5 seconds with `@Async`

**The Problem**:
1. Method spawns async tasks continuously
2. Each task processes blockchain transactions
3. Tasks require database connections
4. When async thread pool exhausts or errors accumulate
5. EntityManager shuts down
6. Application terminates

## Evidence

From logs:
```
Error processing transaction: 0xfbf...
EntityManagerFactory is closed
```

This happened multiple times until Spring Boot gave up and shut down.

## Solutions

### Option 1: Disable Blockchain Listener (Quickest)

Comment out the @Scheduled annotation:

**File**: `BlockchainListenerService.java` line 37
```java
// @Scheduled(fixedDelay = 5000)  // DISABLED FOR NOW
@Async
public void listenToNewBlocks() {
```

### Option 2: Fix Async Thread Pool

Add to `application.yml`:
```yaml
spring:
  task:
    execution:
      pool:
        core-size: 10
        max-size: 20
        queue-capacity: 100
```

### Option 3: Remove @Async from BlockchainListenerService

The @Scheduled + @Async combination is problematic. Make it synchronous:

Remove `@Async` from:
- `listenToNewBlocks()`
- `processBlock()`  
- `processTransaction()`
- `analyzeTradingBehavior()`

## Recommended: Option 1

Disable blockchain listener for now since:
1. You're testing bot detection
2. Don't need live blockchain data yet
3. Can use manual wallet scanning instead

## After Fix

Restart Spring Boot and it should stay running indefinitely.
