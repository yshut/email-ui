@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================
echo   童话临时邮箱 - Fairy Temp Mail
echo ======================================
echo.
echo [1/2] Installing dependencies...
echo (This may take a few minutes...)
call npm install 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Install failed! Check npm/node installation.
    echo.
    pause
    exit /b 1
)
echo [OK] Dependencies installed.
echo.
echo [2/2] Starting development server...
echo.
call npm run dev
