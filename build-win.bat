@echo off
setlocal
chcp 65001 >nul
title Electron Calendar - Build Windows Installer v2
echo ============================================
echo   Electron Calendar - Build Windows Installer v2
echo ============================================
echo.

cd /d "%~dp0"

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

REM Use China mirrors for electron-builder downloads
set "ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/"
set "ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/"

echo [1/2] Building app...
"%NODE_EXE%" node_modules\vite\dist\node\cli.js build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed. Please check the messages above.
    pause
    exit /b 1
)
echo.
echo [2/2] Building Windows installer (.exe)...
"%NODE_EXE%" node_modules\electron-builder\out\cli\cli.js --win --x64
if %errorlevel% neq 0 (
    echo [ERROR] Packaging failed. Please check the messages above.
    pause
    exit /b 1
)
echo.
echo ============================================
echo   Done! Installer is in the release\ folder
echo ============================================
pause
