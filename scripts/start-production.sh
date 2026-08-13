#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-dev}"
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

info()  { echo -e "\033[0;32m[+] $1\033[0m"; }
error() { echo -e "\033[0;31m[!] $1\033[0m"; exit 1; }

wait_for_port() {
    local port="$1" timeout="${2:-30}"
    local elapsed=0
    while ! nc -z 127.0.0.1 "$port" 2>/dev/null; do
        sleep 1
        elapsed=$((elapsed + 1))
        if [ "$elapsed" -ge "$timeout" ]; then
            return 1
        fi
    done
    return 0
}

# Prerequisites
info "Checking prerequisites..."
command -v python3 >/dev/null 2>&1 || error "Python 3 not found"
command -v node    >/dev/null 2>&1 || error "Node.js not found"
command -v npm     >/dev/null 2>&1 || error "npm not found"

# Backend
info "Setting up backend..."
cd "$PROJECT_ROOT/backend"

if [ ! -d venv ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -q -r requirements.txt

# Frontend
info "Setting up frontend..."
cd "$PROJECT_ROOT/frontend"

if [ ! -d node_modules ]; then
    npm install --silent
fi

if [ "$MODE" = "prod" ]; then
    info "Building frontend..."
    npm run build
fi

# Start backend
info "Starting backend..."
cd "$PROJECT_ROOT/backend"
BACKEND_LOG="$PROJECT_ROOT/backend/backend.log"

if [ "$MODE" = "prod" ]; then
    nohup uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4 > "$BACKEND_LOG" 2>&1 &
else
    nohup uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload > "$BACKEND_LOG" 2>&1 &
fi
BACKEND_PID=$!

if wait_for_port 8000; then
    info "Backend running on http://localhost:8000 (PID: $BACKEND_PID)"
else
    error "Backend failed to start. Check $BACKEND_LOG"
fi

# Start frontend
info "Starting frontend..."
cd "$PROJECT_ROOT/frontend"
FRONTEND_LOG="$PROJECT_ROOT/frontend/frontend.log"

if [ "$MODE" = "prod" ]; then
    nohup npm start > "$FRONTEND_LOG" 2>&1 &
else
    nohup npm run dev > "$FRONTEND_LOG" 2>&1 &
fi
FRONTEND_PID=$!

if wait_for_port 3000; then
    info "Frontend running on http://localhost:3000 (PID: $FRONTEND_PID)"
else
    error "Frontend failed to start. Check $FRONTEND_LOG"
fi

info "----------------------------------------"
info "System is running!"
info "  Frontend : http://localhost:3000"
info "  Backend  : http://localhost:8000"
info "  Health   : http://localhost:8000/health"
info "  PIDs     : backend=$BACKEND_PID frontend=$FRONTEND_PID"
info "----------------------------------------"

trap "info 'Stopping...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM
wait
