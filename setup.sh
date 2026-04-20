#!/bin/bash

echo "🏛️  Smart Hostel Management System - Setup Script"
echo "=================================================="

# Check Node
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Please install Node.js v16+ from https://nodejs.org"
  exit 1
fi

echo "✅ Node.js $(node -v) found"

# Check MongoDB
if ! command -v mongod &> /dev/null; then
  echo "⚠️  mongod not found in PATH. Make sure MongoDB is installed and running."
  echo "   Download: https://www.mongodb.com/try/download/community"
fi

# Install backend
echo ""
echo "📦 Installing backend dependencies..."
cd backend && npm install
echo "✅ Backend dependencies installed"

# Install frontend
echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install
echo "✅ Frontend dependencies installed"

echo ""
echo "=================================================="
echo "✅ Setup complete!"
echo ""
echo "TO START THE APP:"
echo "  Terminal 1 (Backend):  cd backend && npm start"
echo "  Terminal 2 (Frontend): cd frontend && npm start"
echo ""
echo "DEFAULT WARDEN LOGIN:"
echo "  Email:    warden@hostel.com"
echo "  Password: warden123"
echo ""
echo "📖 See README.md for full documentation"
echo "=================================================="
