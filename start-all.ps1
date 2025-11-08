# Start All Services Script for Bot Detection System
# Run this script to start ML API, Spring Boot, and Frontend

Write-Host "🚀 Starting Bot Detection System..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is installed
Write-Host "Checking Python..." -ForegroundColor Yellow
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "❌ Python not found. Please install Python 3.8+" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Python found: $($python.Version)" -ForegroundColor Green
Write-Host ""

# Check if Java is installed
Write-Host "Checking Java..." -ForegroundColor Yellow
$java = Get-Command java -ErrorAction SilentlyContinue
if (-not $java) {
    Write-Host "❌ Java not found. Please install Java 17+" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Java found" -ForegroundColor Green
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Host "❌ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Node.js found: $($node.Version)" -ForegroundColor Green
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start ML API (Flask) in new terminal
Write-Host "📡 Starting ML API (Flask)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
Write-Host '🤖 ML API Server' -ForegroundColor Magenta
Write-Host '==================' -ForegroundColor Magenta
cd '$PSScriptRoot\ML\api'
python app.py
"@

Start-Sleep -Seconds 3

# Start Spring Boot Backend in new terminal
Write-Host "🔧 Starting Spring Boot Backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
Write-Host '🛡️  Spring Boot Backend' -ForegroundColor Blue
Write-Host '=======================' -ForegroundColor Blue
cd '$PSScriptRoot\backend-springboot'
mvn spring-boot:run
"@

Start-Sleep -Seconds 5

# Start Frontend in new terminal
Write-Host "🎨 Starting Frontend (React + Vite)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
Write-Host '⚛️  Frontend Server' -ForegroundColor Green
Write-Host '==================' -ForegroundColor Green
cd '$PSScriptRoot\frontend'
npm run dev
"@

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ All services are starting!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Service URLs:" -ForegroundColor Yellow
Write-Host "   ML API:      http://localhost:5000" -ForegroundColor White
Write-Host "   Backend:     http://localhost:8080" -ForegroundColor White
Write-Host "   Frontend:    http://localhost:5173" -ForegroundColor White
Write-Host "   WebSocket:   ws://localhost:8080/ws" -ForegroundColor White
Write-Host ""
Write-Host "🧪 Health Checks:" -ForegroundColor Yellow
Write-Host "   ML API:      curl http://localhost:5000/health" -ForegroundColor White
Write-Host "   Backend:     curl http://localhost:8080/api/analytics/prices" -ForegroundColor White
Write-Host "   Frontend:    Open http://localhost:5173 in browser" -ForegroundColor White
Write-Host ""
Write-Host "📖 See ML_INTEGRATION_GUIDE.md for detailed documentation" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "⏳ Waiting for services to start (30 seconds)..." -ForegroundColor Yellow

Start-Sleep -Seconds 30

# Test ML API
Write-Host ""
Write-Host "🧪 Testing ML API..." -ForegroundColor Yellow
try {
    $mlHealth = Invoke-RestMethod -Uri "http://localhost:5000/health" -Method Get -ErrorAction Stop
    Write-Host "✅ ML API is running!" -ForegroundColor Green
    Write-Host "   Status: $($mlHealth.status)" -ForegroundColor White
} catch {
    Write-Host "⚠️  ML API not responding yet (may still be starting)" -ForegroundColor Yellow
}

# Test Backend API
Write-Host ""
Write-Host "🧪 Testing Backend API..." -ForegroundColor Yellow
try {
    $backendHealth = Invoke-RestMethod -Uri "http://localhost:8080/api/analytics/prices" -Method Get -ErrorAction Stop
    Write-Host "✅ Backend is running!" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Backend not responding yet (may still be starting)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🎉 Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Open http://localhost:5173 in your browser" -ForegroundColor White
Write-Host "2. Navigate to 'Live Feed' page" -ForegroundColor White
Write-Host "3. Watch for real-time bot detections!" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
