@echo off
cd /d %~dp0

echo Starting backend...
start "aggro-backend" cmd /k "cd backend && npm run dev"

timeout /t 2 >nul

echo Starting web...
start "aggro-web" cmd /k "cd web && npm run start"

timeout /t 3 >nul

echo.
echo Both servers are starting.
echo Backend: http://localhost:6000
echo Web:     http://localhost:5173
echo Open http://localhost:5173 in your browser.
pause
