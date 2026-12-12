@echo off
chcp 65001 >nul
title Electron Calendar - Build Windows Installer v2
echo ============================================
echo   Electron Calendar - Build Windows Installer v2
echo ============================================
echo.

REM Self-elevate to Administrator.
REM Required because electron-builder unpacks winCodeSign which contains
REM macOS symlinks; creating them needs the SeCreateSymbolicLink privilege.
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo Requesting administrator privileges, please click YES on the UAC prompt...
    powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
    exit /b
)

cd /d "%~dp0"
echo Running as Administrator: OK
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
