@echo off
REM NutriSight Backend - Quick Setup Script for Windows

echo ╔═══════════════════════════════════════════════════════╗
echo ║                                                       ║
echo ║     🥗 NutriSight Backend Setup Script 🥗            ║
echo ║                                                       ║
echo ╚═══════════════════════════════════════════════════════╝
echo.

REM Check Node.js version
echo 📦 Checking Node.js version...
node -v >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed
    echo    Please install Node.js 18 or higher from https://nodejs.org/
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set node_version=%%i
echo ✅ Node.js version: %node_version%
echo.

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if errorlevel 1 (
    echo ❌ Failed to install dependencies
    exit /b 1
)

echo ✅ Dependencies installed
echo.

REM Check for .env file
echo 🔧 Checking environment configuration...
if not exist .env (
    echo ⚠️  .env file not found. Creating from .env.example...
    copy .env.example .env
    echo ✅ Created .env file
    echo.
    echo ⚠️  IMPORTANT: Please edit .env and add your OpenAI API key:
    echo    OPENAI_API_KEY=sk-your-actual-key-here
    echo.
) else (
    echo ✅ .env file exists
    findstr /C:"your-openai-api-key-here" .env >nul
    if not errorlevel 1 (
        echo ⚠️  WARNING: OpenAI API key not configured in .env
        echo    Please edit .env and add your actual API key
        echo.
    ) else (
        echo ✅ OpenAI API key appears to be configured
    )
)

echo.
echo ╔═══════════════════════════════════════════════════════╗
echo ║                  Setup Complete! 🎉                   ║
echo ╚═══════════════════════════════════════════════════════╝
echo.
echo Next steps:
echo 1. Edit .env file and add your OpenAI API key
echo 2. Run: npm run dev
echo 3. Test: curl http://localhost:3000/api/health-check
echo.
echo For detailed instructions, see README.md
echo.

pause
