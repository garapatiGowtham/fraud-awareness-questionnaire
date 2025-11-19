@echo off
setlocal enabledelayedexpansion

echo 🏦 Bank Fraud Awareness Questionnaire Setup
echo ============================================
echo.

REM Check Node.js version
echo 📋 Checking prerequisites...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ and try again.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set node_version=%%i
echo ✅ Node.js: !node_version!

REM Check MongoDB
mongosh --eval "db.runCommand('ismaster')" >nul 2>&1
if errorlevel 1 (
    echo ⚠️  MongoDB is not running. Please start MongoDB service.
    echo    - On Windows: net start MongoDB
    echo.
)

REM Setup backend
echo ⚙️  Setting up backend...
cd backend

if not exist ".env" (
    echo 📝 Creating backend .env file...
    copy .env.example .env >nul
    echo ✅ Created .env file. Please review and update if needed.
)

echo 📦 Installing backend dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed successfully

REM Setup frontend
echo.
echo ⚙️  Setting up frontend...
cd ../frontend

echo 📦 Installing frontend dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✅ Frontend dependencies installed successfully

REM Create start script
cd ..
echo 📝 Creating start script...

(
echo @echo off
echo echo 🚀 Starting Bank Fraud Awareness Questionnaire
echo echo ================================================
echo echo.
echo echo 📊 Starting backend server...
echo start "Backend" cmd /c "cd backend && npm run dev"
echo echo 💻 Starting frontend server...
echo start "Frontend" cmd /c "cd frontend && npm run dev"
echo echo.
echo echo ✅ Services started successfully!
echo echo.
echo echo 🌐 Frontend: http://localhost:3000
echo echo 🔧 Backend API: http://localhost:5000
echo echo ❤️  Health Check: http://localhost:5000/health
echo echo.
echo echo Check the opened terminal windows for logs
echo pause
) > start-dev.bat

(
echo @echo off
echo echo 🐳 Starting with Docker Compose
echo echo ================================
echo echo.
echo docker info >nul 2>&1
echo if errorlevel 1 (
echo     echo ❌ Docker is not running. Please start Docker and try again.
echo     pause
echo     exit /b 1
echo ^)
echo echo 🏗️  Building and starting containers...
echo docker-compose up -d
echo if errorlevel 1 (
echo     echo ❌ Failed to start services with Docker
echo     pause
echo     exit /b 1
echo ^)
echo echo.
echo echo ✅ Services started successfully!
echo echo.
echo echo 🌐 Frontend: http://localhost:3000
echo echo 🔧 Backend API: http://localhost:5000
echo echo 🗄️  MongoDB: localhost:27017
echo echo.
echo echo 📊 Check status: docker-compose ps
echo echo 📋 View logs: docker-compose logs -f
echo echo 🛑 Stop services: docker-compose down
echo pause
) > start-docker.bat

REM Final instructions
echo.
echo 🎉 Setup completed successfully!
echo.
echo 📚 Quick Start Options:
echo.
echo 1️⃣  Development Mode:
echo    start-dev.bat
echo.
echo 2️⃣  Docker Mode:
echo    start-docker.bat
echo.
echo 📖 Documentation:
echo    - README.md - Full documentation
echo    - docs/testing-guide.md - Testing instructions
echo.
echo 🔧 Manual Start:
echo    Backend:  cd backend ^&^& npm run dev
echo    Frontend: cd frontend ^&^& npm run dev
echo.
echo Happy coding! 🚀
echo.
pause