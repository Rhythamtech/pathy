#!/bin/bash
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}Building & starting Pathy (frontend + backend in one container)...${NC}"
docker compose -f "$(dirname "$0")/docker-compose.yml" up --build -d

echo -e "${GREEN}✓ Pathy is running at http://localhost:7777${NC}"
echo -e "  Logs: docker compose logs -f pathy"
echo -e "  Stop: docker compose down"
