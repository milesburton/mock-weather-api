#!/bin/bash
# Quick Railway deployment check script

echo "🚂 Railway Deployment Check"
echo "============================"
echo ""

echo "Project URL:"
echo "https://railway.com/project/2e97c313-f310-465e-8cce-dbbb509af30f"
echo ""

echo "Expected App URL:"
echo "https://home-weather-map-production.up.railway.app"
echo ""

echo "Testing if app is accessible..."
echo ""

# Try to check if the URL is responding (if curl/wget available)
if command -v curl &> /dev/null; then
    echo "Checking main page..."
    curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" https://home-weather-map-production.up.railway.app/ || echo "Could not reach app"
    echo ""
    echo "Checking Swagger..."
    curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" https://home-weather-map-production.up.railway.app/swagger || echo "Could not reach swagger"
elif command -v wget &> /dev/null; then
    wget -q --spider https://home-weather-map-production.up.railway.app/ && echo "✅ Main page is UP" || echo "❌ Main page is DOWN"
    wget -q --spider https://home-weather-map-production.up.railway.app/swagger && echo "✅ Swagger is UP" || echo "❌ Swagger is DOWN"
else
    echo "⚠️  curl/wget not available. Check URLs manually in browser:"
    echo "   Main: https://home-weather-map-production.up.railway.app/"
    echo "   Swagger: https://home-weather-map-production.up.railway.app/swagger"
fi

echo ""
echo "To manually link and deploy:"
echo "  1. Run: railway link"
echo "  2. Select: Miles Burton's Projects → home-weather-map"
echo "  3. Run: railway up"
echo ""
