@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================
echo   童话临时邮箱 - 开始安装依赖
echo ======================================
echo.
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] 安装失败！请检查 node 和 npm 是否正确安装。
    pause
) else (
    echo.
    echo [OK] 依赖安装成功！
    echo 请双击 run-dev.bat 启动开发服务器。
    pause
)
