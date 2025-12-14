#!/bin/bash

# NutriSight Backend - Quick Setup Script

echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║     🥗 NutriSight Backend Setup Script 🥗            ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check Node.js version
echo "📦 Checking Node.js version..."
node_version=$(node -v 2>/dev/null)
if [ $? -ne 0 ]; then
    echo "❌ Node.js is not installed"
    echo "   Please install Node.js 18 or higher from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $node_version"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"
echo ""

# Check for .env file
echo "🔧 Checking environment configuration..."
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from .env.example..."
    cp .env.example .env
    echo "✅ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env and add your OpenAI API key:"
    echo "   OPENAI_API_KEY=sk-your-actual-key-here"
    echo ""
else
    echo "✅ .env file exists"
    
    # Check if API key is set
    if grep -q "your-openai-api-key-here" .env; then
        echo "⚠️  WARNING: OpenAI API key not configured in .env"
        echo "   Please edit .env and add your actual API key"
        echo ""
    else
        echo "✅ OpenAI API key appears to be configured"
    fi
fi

echo ""
echo "╔═══════════════════════════════════════════════════════╗"
echo "║                  Setup Complete! 🎉                   ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo "1. Edit .env file and add your OpenAI API key"
echo "2. Run: npm run dev"
echo "3. Test: curl http://localhost:3000/api/health-check"
echo ""
echo "For detailed instructions, see README.md"
echo ""
