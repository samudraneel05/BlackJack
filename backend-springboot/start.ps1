# Start Spring Boot Backend
Write-Host "Starting BlackJack Bot Detection Backend..." -ForegroundColor Green
Write-Host "Server will run on http://localhost:3001" -ForegroundColor Cyan

cd $PSScriptRoot
java -jar target\bot-detection-1.0.0.jar
