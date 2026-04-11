@echo off
SETLOCAL EnableDelayedExpansion

echo 🚀 Starting ExportMitra Setup...

:: Check for Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ Node.js is not installed! Please install Node.js (v18+) from https://nodejs.org/
    pause
    exit /b
)

echo ✅ Node.js detected.

:: 1. Install Dependencies
echo 📦 Installing dependencies (this may take a minute)...
call npm install
if %ERRORLEVEL% neq 0 (
    echo ❌ npm install failed!
    pause
    exit /b
)

:: 2. Setup .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating default .env file...
    echo DATABASE_URL="file:./prisma/dev.db" > .env
    echo GROQ_API_KEY="your_groq_api_key_here" >> .env
    echo ⚠️  Please edit the .env file later to add your real GROQ_API_KEY.
) else (
    echo ✅ .env file already exists.
)

:: 3. Initialize Database
echo 🗄️  Syncing database schema...
call npx prisma db push
if %ERRORLEVEL% neq 0 (
    echo ❌ Prisma db push failed!
    pause
    exit /b
)

:: 4. Start Development Server
echo 🌟 Everything is ready! Starting the development server...
echo 🌍 The app will be available at http://localhost:3000
call npm run dev

pause
