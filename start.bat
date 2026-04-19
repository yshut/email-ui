@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo ============================================
echo   童话临时邮箱 - Fairy Temp Mail
echo ============================================
echo.
echo 正在安装依赖...
call npm install
if %errorlevel% neq 0 goto :error
echo.
echo 依赖安装成功！正在启动服务器...
echo 请在浏览器访问: http://localhost:5173
echo.
call npm run dev
goto :end

:error
echo.
echo [错误] 安装失败！
echo 请确保已安装 Node.js (https://nodejs.org)
echo.
pause

:end
pause
