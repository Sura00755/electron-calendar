@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Electron Calendar - Dev Mode v3
echo ============================================
echo   Electron Calendar - Dev Mode v3
echo ============================================
echo.

REM Fix: prevent Electron from running as plain Node in some IDE/terminal environments
set ELECTRON_RUN_AS_NODE=

REM Locate node.exe: prefer WorkBuddy bundled node (not on system PATH), then PATH, then common installs
set "NODE_EXE="
if exist "%USERPROFILE%\.workbuddy\binaries\node\versions\22.23.4-6\node.exe" set "NODE_EXE=%USERPROFILE%\.workbuddy\binaries\node\versions\22.23.4-6\node.exe"
if not defined NODE_EXE for /f "delims=" %%i in ('where node 2^>nul') do (
    if not defined NODE_EXE set "NODE_EXE=%%i"
)
if not defined NODE_EXE if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "NODE_EXE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not defined NODE_EXE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"

if not defined NODE_EXE (
    echo [ERROR] node.exe not found. Please install Node.js or add it to PATH.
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
