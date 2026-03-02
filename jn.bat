@echo off
title Journal App
echo.
echo  ==============================================
echo   Journal App - Starting development server...
echo  ==============================================
echo.

:: Check if .env.local has a real API key
findstr /C:"your-anthropic-api-key-here" .env.local >nul 2>&1
if not errorlevel 1 (
    echo  WARNING: You have not set your ANTHROPIC_API_KEY in .env.local
    echo  Please edit .env.local and replace "your-anthropic-api-key-here"
    echo  with your real Anthropic API key from https://console.anthropic.com
    echo.
    pause
)

:: Start Next.js dev server in background
echo  Starting server on http://localhost:3000 ...
start /B npm run dev

:: Wait a few seconds for the server to boot
echo  Waiting for server to start...
timeout /t 4 /nobreak >nul

:: Open browser
echo  Opening browser...
start "" "http://localhost:3000"

echo.
echo  Server is running. Press Ctrl+C in the npm window to stop.
echo.
