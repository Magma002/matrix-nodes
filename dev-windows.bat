@echo off
echo Starting Nova Nodes Development Server (Windows)
echo Disabling Turbopack to avoid access issues...
set TURBOPACK=0
npm run dev
pause