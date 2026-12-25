@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title Electron Calendar - Dev Mode v3
echo ============================================
echo   Electron Calendar - Dev Mode v3
echo ============================================
echo.

REM Fix: prevent Electron from running as plain Node in some IDE/terminal environments
set ELECTRON_RUN_AS_NODE=

set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
set "PATH=%ProgramFiles%\nodejs;%PATH%"
if not exist "%NODE_EXE%" (
    echo [ERROR] Install Node.js for Windows in "%ProgramFiles%\nodejs".
    pause
    exit /b 1
)
echo Using node: %NODE_EXE%
echo.

echo [1/2] Building app...
"%NODE_EXE%" node_modules\vite\dist\node\cli.js build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed. Please check the messages above.
    pause
    exit /b 1
)
echo.
echo [2/2] Starting Electron...
"%NODE_EXE%" node_modules\electron\cli.js .
echo.
echo Electron exited. Press any key to close this window.
pause
