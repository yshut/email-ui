@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================
echo   童话临时邮箱 - Fairy Temp Mail
echo ======================================
echo.
echo 正在启动开发服务器...
echo 启动成功后请访问: http://localhost:5173
echo.
echo 按 Ctrl+C 可以停止服务器
echo.
call npm run dev
