#!/usr/bin/env bash
# start.sh — Launches backend and frontend in parallel
# Usage: chmod +x start.sh && ./start.sh

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║  Business Analytics Platform — Local Startup         ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# ── Backend ───────────────────────────────────────────────
echo "▶  Starting FastAPI backend on http://localhost:8000 ..."
cd "$ROOT/backend"

if [ ! -d "venv" ]; then
  echo "   Creating virtual environment..."
  python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt -q

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

# ── Frontend ──────────────────────────────────────────────
echo ""
echo "▶  Starting React frontend on http://localhost:5173 ..."
cd "$ROOT/frontend"

if [ ! -d "node_modules" ]; then
  echo "   Installing npm packages..."
  npm install
fi

npm run dev &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "✅  Both servers running!"
echo "   Dashboard → http://localhost:5173"
echo "   API Docs  → http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services."

# Wait and clean up on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait
