@echo off
cd /d "%~dp0"
setlocal

echo ==================================
echo   Silvermedcare - Start
echo ==================================
echo.
echo Project dir: %cd%
echo.

echo Checking frontend dependencies...
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd /d "%~dp0frontend"
    call npm install
    cd /d "%~dp0"
)

echo.
echo Checking backend dependencies...
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd /d "%~dp0backend"
    call npm install
    cd /d "%~dp0"
)

echo.
echo Starting frontend and backend in this window...
echo Close this window to stop both services.
echo ==================================
echo Frontend: http://localhost:3000
echo Backend : http://localhost:8000
echo ==================================
echo.

start "" http://localhost:3000

start "frontend-dev" /b cmd /c "cd /d ""%~dp0frontend"" && npm run dev -- --port 3000 --host 0.0.0.0"
start "backend-dev" /b cmd /c "cd /d ""%~dp0backend"" && call npm run build && npm run start"

echo Services started. Keep this window open.
echo.

cmd /k
