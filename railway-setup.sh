#!/bin/bash
# Railway deployment setup script

set -e

echo "🚂 Railway Deployment Setup"
echo "============================"
echo ""

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Installing..."
    bun add -g @railway/cli
fi

echo "✅ Railway CLI installed"
echo ""

# Login to Railway
echo "📝 Logging in to Railway..."
echo "   (This will open a browser window)"
railway login

echo ""
echo "🔗 Linking to Railway project..."
echo ""
echo "Choose one of the following:"
echo "1. Create a new project: railway init"
echo "2. Link to existing project: railway link"
echo ""
read -p "Enter choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    railway init
elif [ "$choice" = "2" ]; then
    railway link
else
    echo "❌ Invalid choice"
    exit 1
fi

echo ""
echo "🚀 Ready to deploy!"
echo ""
echo "To deploy your app, run:"
echo "  railway up"
echo ""
echo "To view your deployment:"
echo "  railway open"
echo ""
