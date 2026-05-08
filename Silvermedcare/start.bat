@echo off
cd /d "%~dp0"
setlocal

echo ==================================
echo   Silver Medcare - Frontend Start
echo ==================================
echo.
echo Project dir: %cd%
echo.

if not exist "frontend\" (
    echo [ERROR] frontend directory not found.
    pause
    exit /b 1
)

if not exist "frontend\.env" (
    echo Creating frontend\.env from frontend\.env.example ...
    copy /Y "frontend\.env.example" "frontend\.env" >nul
)

echo Checking frontend dependencies...
if not exist "frontend\node_modules\vite" (
    echo Installing frontend dependencies...
    cd /d "%~dp0frontend"
    call npm install --ignore-scripts
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Please close any process locking node_modules and try again.
        pause
        exit /b 1
    )
    cd /d "%~dp0"
)

echo.
echo Checking if Node can spawn frontend build tools...
cd /d "%~dp0frontend"
node -e "const {spawnSync}=require('child_process'); const result=spawnSync(process.execPath,['-v'],{encoding:'utf8'}); process.exit(result.error ? 1 : 0)"
if errorlevel 1 (
    echo [ERROR] Current Node.js cannot spawn child processes on this machine.
    echo Vite/esbuild cannot run in this environment, so local dev startup is blocked.
    echo Recommended next step: deploy the frontend to Vercel or Netlify for cloud build.
    pause
    exit /b 1
)

echo.
echo Starting frontend dev server...
echo ==================================
echo Frontend: http://localhost:3000
echo ==================================
echo.

start "" http://localhost:3000

call npm run dev -- --port 3000 --host 0.0.0.0

if errorlevel 1 (
    echo.
    echo [ERROR] Frontend failed to start.
    pause
    exit /b 1
)
