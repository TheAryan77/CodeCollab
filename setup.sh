#!/bin/bash

echo "🚀 CodeCollab Backend Setup"
echo "============================"

# Check prerequisites
echo ""
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Installing pnpm..."
    npm install -g pnpm@9.0.0
fi

if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker"
    exit 1
fi

echo "✅ All prerequisites met"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
pnpm install

# Start infrastructure
echo ""
echo "🐳 Starting PostgreSQL and Redis..."
docker-compose -f docker-compose.dev.yml up -d

# Wait for postgres to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Run migrations
echo ""
echo "🗄️  Running database migrations..."
pnpm --filter @repo/database db:generate
pnpm --filter @repo/database db:migrate

# Seed data
echo ""
read -p "Do you want to seed sample data? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌱 Seeding database..."
    pnpm --filter @repo/database db:seed
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎉 You can now start the backend services:"
echo "   pnpm dev"
echo ""
echo "Services will be available at:"
echo "   - API Server: http://localhost:3001"
echo "   - WebSocket Server: ws://localhost:3002"
echo "   - Code Executor: http://localhost:3003"
echo ""
echo "View database:"
echo "   pnpm --filter @repo/database db:studio"
