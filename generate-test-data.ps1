# PowerShell script to generate test bot data

Write-Host "🤖 Generating test bot data..." -ForegroundColor Cyan

try {
    # Generate 50 test bots
    $response = Invoke-RestMethod -Uri "http://localhost:3001/api/test/generate-bots?count=50" -Method POST -ContentType "application/json"
    
    if ($response.success) {
        Write-Host "✅ Successfully generated $($response.count) test bots!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to generate test data: $($response.error)" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
    Write-Host "Make sure the backend is running on port 3001" -ForegroundColor Yellow
}
