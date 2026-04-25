@echo off
REM start.bat — Launches backend and frontend on Windows
REM Usage: double-click or run from terminal

echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║  Business Analytics Platform — Local Startup         ║
echo ╚══════════════════════════════════════════════════════╝
echo.

REM ── Backend
echo Starting FastAPI backend on http://localhost:8000 ...
cd backend
if not exist venv (
  python -m venv venv
)
call venv\Scripts\activate
pip install -r requirements.txt -q
start "FastAPI Backend" cmd /k "uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

REM ── Frontend
echo Starting React frontend on http://localhost:5173 ...
cd ..\frontend
if not exist node_modules (
  npm install
)
start "React Frontend" cmd /k "npm run dev"

echo.
echo Both servers launching in separate windows.
echo   Dashboard: http://localhost:5173
echo   API Docs:  http://localhost:8000/docs
echo.
pause
