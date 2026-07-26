#!/bin/bash
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo -e "${GREEN}Starting Pathy-RoadMap-AI (dev mode)...${NC}"

# ── Shutdown Cleanup Function ──────────────────────────────────────────────
cleanup() {
  echo -e "\n${GREEN}Shutting down all servers...${NC}"
  # Kill child process group
  pkill -P $$ 2>/dev/null || true
  # Kill anything remaining on ports 7777 and 5173
  lsof -ti:7777 | xargs kill -9 2>/dev/null || true
  lsof -ti:5173 | xargs kill -9 2>/dev/null || true
  exit 0
}
trap cleanup EXIT INT TERM

# ── Backend ────────────────────────────────────────────────────────────────
echo -e "${BLUE}[Backend]${NC} Starting FastAPI on :7777..."
cd "$SCRIPT_DIR/backend"
if [ ! -f .env ]; then
  echo "  No .env found — copying from .env.example"
  cp .env.example .env
fi
source .venv/bin/activate
uv run python server.py &
BACKEND_PID=$!
cd "$SCRIPT_DIR"

# ── Frontend ───────────────────────────────────────────────────────────────
echo -e "${BLUE}[Frontend]${NC} Starting Vite on :5173..."
cd "$SCRIPT_DIR/frontend"
VITE_API_URL=http://localhost:7777 npm run dev &
FRONTEND_PID=$!
cd "$SCRIPT_DIR"

echo -e "${GREEN}Both servers running. Ctrl+C to stop.${NC}"
echo -e "  Backend  → http://localhost:7777"
echo -e "  Frontend → http://localhost:5173"

wait
