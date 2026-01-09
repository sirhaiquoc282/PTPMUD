#!/bin/bash
# Script to completely reset and clean the project

echo "🧹 Starting clean reset of the project..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Stop all running processes
echo -e "${YELLOW}Step 1: Stopping all running processes...${NC}"
cd "$(dirname "$0")/.."

# Kill backend server if running
echo "  - Stopping backend server..."
bash scripts/kill-port.sh 57679 2>/dev/null || true

# Stop Docker containers
echo "  - Stopping Docker containers..."
docker-compose down -v 2>/dev/null || true

echo -e "${GREEN}✅ All processes stopped${NC}"
echo ""

# Step 2: Clean Docker volumes and containers
echo -e "${YELLOW}Step 2: Cleaning Docker resources...${NC}"
docker-compose down -v --remove-orphans 2>/dev/null || true
docker volume rm backend_mongodb_data backend_mongodb_config 2>/dev/null || true
echo -e "${GREEN}✅ Docker resources cleaned${NC}"
echo ""

# Step 3: Clean Node.js dependencies
echo -e "${YELLOW}Step 3: Cleaning Node.js dependencies...${NC}"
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

# Step 4: Clean Prisma generated files
echo -e "${YELLOW}Step 4: Cleaning Prisma generated files...${NC}"
if [ -d "node_modules/.prisma" ]; then
  echo "  - Removing Prisma generated files..."
  rm -rf node_modules/.prisma
fi
echo -e "${GREEN}✅ Prisma files cleaned${NC}"
echo ""

# Step 5: Clean build files
echo -e "${YELLOW}Step 5: Cleaning build files...${NC}"
if [ -d "dist" ]; then
  echo "  - Removing dist folder..."
  rm -rf dist
fi
echo -e "${GREEN}✅ Build files cleaned${NC}"
echo ""

echo -e "${GREEN}🎉 Clean reset completed!${NC}"
echo ""
echo "Next steps:"
echo "  1. Run: npm install"
echo "  2. Run: npm run docker:setup"
echo "  3. Run: npm run prisma:generate"
echo "  4. Run: npm run prisma:seed"
echo "  5. Run: npm run dev"

