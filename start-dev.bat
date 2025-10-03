@echo off
echo Starting root.lol development environment...
echo.

echo Starting Docker containers...
docker compose up -d

timeout /t 3 /nobreak >nul

echo Starting API server...
start "API Server" cmd /k "cd packages\api && npm run dev"

timeout /t 2 /nobreak >nul

echo Starting Web app...
start "Web App" cmd /k "cd apps\web && npm run dev"

timeout /t 2 /nobreak >nul

echo Starting Dashboard...
start "Dashboard" cmd /k "cd apps\dashboard && npm run dev"

timeout /t 2 /nobreak >nul

echo Starting Admin panel...
start "Admin Panel" cmd /k "cd apps\admin && npm run dev"

echo.
echo ================================
echo All services started!
echo ================================
echo API:       http://localhost:4000
echo Web:       http://localhost:3000
echo Dashboard: http://localhost:3001
echo Admin:     http://localhost:3002
echo ================================
echo.
pause