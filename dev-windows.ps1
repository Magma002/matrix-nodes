Write-Host "Starting Nova Nodes Development Server (Windows)" -ForegroundColor Green
Write-Host "Disabling Turbopack to avoid access issues..." -ForegroundColor Yellow

$env:TURBOPACK = "0"
npm run dev:turbo