#!/bin/bash

# Bank Fraud Awareness Questionnaire Setup Script
# This script sets up the development environment

echo "🏦 Bank Fraud Awareness Questionnaire Setup"
echo "============================================"
echo ""

# Check Node.js version
echo "📋 Checking prerequisites..."
node_version=$(node --version 2>/dev/null || echo "not installed")
if [[ $node_version == "not installed" ]]; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ and try again."
    exit 1
fi

echo "✅ Node.js: $node_version"

# Check MongoDB
mongo_running=$(mongosh --eval "db.runCommand('ismaster')" 2>/dev/null || echo "not running")
if [[ $mongo_running == "not running" ]]; then
    echo "⚠️  MongoDB is not running. Please start MongoDB service."
    echo "   - On Windows: net start MongoDB"
    echo "   - On macOS: brew services start mongodb/brew/mongodb-community"
    echo "   - On Linux: sudo systemctl start mongod"
    echo ""
fi

# Setup backend
echo "⚙️  Setting up backend..."
cd backend

if [ ! -f ".env" ]; then
    echo "📝 Creating backend .env file..."
    cp .env.example .env
    echo "✅ Created .env file. Please review and update if needed."
fi

echo "📦 Installing backend dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Backend dependencies installed successfully"
else
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

# Setup frontend
echo ""
echo "⚙️  Setting up frontend..."
cd ../frontend

echo "📦 Installing frontend dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed successfully"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

# Create start script
cd ..
echo "📝 Creating start script..."

cat > start-dev.sh << 'EOF'
#!/bin/bash

echo "🚀 Starting Bank Fraud Awareness Questionnaire"
echo "================================================"

# Function to kill background processes on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down services..."
    jobs -p | xargs -r kill
    exit 0
}
trap cleanup SIGINT SIGTERM

# Start backend
echo "📊 Starting backend server..."
cd backend
npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "💻 Starting frontend server..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Services started successfully!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:5000"
echo "❤️  Health Check: http://localhost:5000/health"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for background processes
wait
EOF

chmod +x start-dev.sh

cat > start-docker.sh << 'EOF'
#!/bin/bash

echo "🐳 Starting with Docker Compose"
echo "================================"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose > /dev/null 2>&1; then
    echo "❌ docker-compose is not installed. Please install docker-compose and try again."
    exit 1
fi

echo "🏗️  Building and starting containers..."
docker-compose up -d

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Services started successfully!"
    echo ""
    echo "🌐 Frontend: http://localhost:3000"
    echo "🔧 Backend API: http://localhost:5000"
    echo "🗄️  MongoDB: localhost:27017"
    echo ""
    echo "📊 Check status: docker-compose ps"
    echo "📋 View logs: docker-compose logs -f"
    echo "🛑 Stop services: docker-compose down"
else
    echo "❌ Failed to start services with Docker"
    exit 1
fi
EOF

chmod +x start-docker.sh

# Final instructions
echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📚 Quick Start Options:"
echo ""
echo "1️⃣  Development Mode:"
echo "   ./start-dev.sh"
echo ""
echo "2️⃣  Docker Mode:"
echo "   ./start-docker.sh"
echo ""
echo "📖 Documentation:"
echo "   - README.md - Full documentation"
echo "   - docs/testing-guide.md - Testing instructions"
echo ""
echo "🔧 Manual Start:"
echo "   Backend:  cd backend && npm run dev"
echo "   Frontend: cd frontend && npm run dev"
echo ""
echo "Happy coding! 🚀"