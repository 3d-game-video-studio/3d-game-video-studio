@echo off
title 3D GAME & VIDEO STUDIO Launcher
cd /d "C:\Users\HP\.gemini\antigravity\scratch\3d-game-video-studio"

netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul
if errorlevel 1 (
  start "3D Game & Video Studio Server" /min cmd /c "npm.cmd run dev -- --port 5173 --strictPort"
  timeout /t 3 /nobreak >nul
)

start "" "http://localhost:5173/"
exit /b 0
