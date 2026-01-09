#!/bin/bash
# Script to completely reset and clean the frontend project

echo "🧹 Starting clean reset of the frontend..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Stop all running processes
echo -e "${YELLOW}Step 1: Stopping all running processes...${NC}"
cd "$(dirname "$0")/.."

# Kill frontend dev server if running (common ports)
for port in 5173 5174 5175 3000; do
  if command -v netstat &> /dev/null; then
    PID=$(netstat -ano 2>/dev/null | grep ":$port" | grep LISTENING | awk '{print $5}' | head -1)
    if [ ! -z "$PID" ]; then
      echo "  - Stopping process on port $port (PID: $PID)..."
      taskkill //F //PID $PID 2>/dev/null || kill -9 $PID 2>/dev/null || true
    fi
  fi
done

echo -e "${GREEN}✅ All processes stopped${NC}"
echo ""

# Step 2: Clean Node.js dependencies
echo -e "${YELLOW}Step 2: Cleaning Node.js dependencies...${NC}"
if [ -d "node_modules" ]; then
  echo "  - Removing node_modules..."
  rm -rf node_modules
fi
if [ -f "package-lock.json" ]; then
  echo "  - Removing package-lock.json..."
  rm -f package-lock.json
fi
echo -e "${GREEN}✅ Node.js dependencies cleaned${NC}"
echo ""

# Step 3: Clean build files
echo -e "${YELLOW}Step 3: Cleaning build files...${NC}"
if [ -d "dist" ]; then
  echo "  - Removing dist folder..."
  rm -rf dist
fi
if [ -d "build" ]; then
  echo "  - Removing build folder..."
  rm -rf build
fi
if [ -d ".vite" ]; then
  echo "  - Removing .vite cache..."
  rm -rf .vite
fi
echo -e "${GREEN}✅ Build files cleaned${NC}"
echo ""

# Step 4: Clean Electron build files
echo -e "${YELLOW}Step 4: Cleaning Electron build files...${NC}"
if [ -d "dist-electron" ]; then
  echo "  - Removing dist-electron folder..."
  rm -rf dist-electron
fi
echo -e "${GREEN}✅ Electron files cleaned${NC}"
echo ""

echo -e "${GREEN}🎉 Frontend clean reset completed!${NC}"
echo ""
echo "Next steps:"
echo "  1. Run: npm install --legacy-peer-deps"
echo "  2. Run: npm run dev"

