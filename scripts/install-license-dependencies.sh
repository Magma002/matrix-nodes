#!/bin/bash

# Install License System Dependencies
# Run this script to install all required packages

echo "🔐 Installing License System Dependencies..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Core dependencies
echo "📦 Installing Firebase Admin SDK..."
npm install firebase-admin

echo "📦 Installing dotenv (if not already installed)..."
npm install dotenv

# Development dependencies
echo "📦 Installing Firebase Tools (CLI)..."
npm install -g firebase-tools

# Optional: Code obfuscation
echo "📦 Installing JavaScript Obfuscator (optional)..."
npm install --save-dev javascript-obfuscator

# Optional: Binary compilation
echo "📦 Installing pkg for binary compilation (optional)..."
npm install --save-dev pkg

echo ""
echo "✅ All dependencies installed!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 Next Steps:"
echo "1. Setup Firebase project"
echo "2. Download firebase-service-account.json"
echo "3. Deploy Firestore security rules"
echo "4. Generate your first license"
echo ""
echo "📖 See docs/LICENSE_DEPLOYMENT_GUIDE.md for details"
