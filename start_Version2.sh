#!/bin/bash

echo "🚀 Starting root.lol..."

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}📦 Installing dependencies...${NC}"
npm install

echo -e "${BLUE}🐳 Starting Docker services...${NC}"
docker-compose up -d

echo -e "${BLUE}⏳ Waiting for database...${NC}"
sleep 5

echo -e "${BLUE}🗄️ Setting up database...${NC}"
npm run db:generate
npm run db:migrate

echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo -e "${GREEN}Starting servers:${NC}"
echo -e "  - API: http://localhost:4000"
echo -e "  - Web: http://localhost:3000"
echo -e "  - Dashboard: http://localhost:3001"
echo -e "  - Admin: http://localhost:3002"
echo ""
echo -e "${BLUE}Starting development servers...${NC}"

# Start all in background
npm run api:dev &
npm run web:dev &
npm run dashboard:dev &
npm run admin:dev &

wait