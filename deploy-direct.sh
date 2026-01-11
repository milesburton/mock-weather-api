#!/bin/bash

# Direct deployment script for Mock Weather API
# Deploys from dev environment to remote server via SSH

set -e

# Load environment variables from .env file
if [ -f .env ]; then
    set -a
    source .env
    set +a
else
    echo "❌ Error: .env file not found"
    echo "📝 Copy .env.example to .env and configure your deployment settings"
    exit 1
fi

# Use environment variables
TARGET="${DEPLOY_TARGET}"
APP_NAME="mockweatherapi"
REMOTE_DEPLOY_DIR="${DEPLOY_DIR:-mockweatherapi}"
DEPLOY_PORT="${DEPLOY_PORT:-3002}"
SSH_KEY="${DEPLOY_SSH_KEY:-/root/.ssh/id_rsa}"

echo "🚀 Deploying Mock Weather API to ${TARGET}..."

# Get git commit hash
GIT_COMMIT=$(git rev-parse --short HEAD 2>/dev/null || echo "unknown")
echo "{\"version\":\"1.0.0\",\"commit\":\"${GIT_COMMIT}\",\"buildTime\":\"$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)\"}" > version.json

# Build locally first
echo "📦 Building application..."
bun run build

# Create deployment archive
echo "📦 Creating deployment package..."
tar czf /tmp/${APP_NAME}.tar.gz \
  --exclude='.git' \
  --exclude='node_modules' \
  --exclude='.bun' \
  --exclude='.devcontainer' \
  --exclude='.appcontainer' \
  --exclude='.claude' \
  --exclude='*.log' \
  .

# Transfer files to server
echo "📤 Transferring files to ${TARGET}..."
ssh -i ${SSH_KEY} ${TARGET} "mkdir -p ~/${REMOTE_DEPLOY_DIR}"
scp -i ${SSH_KEY} /tmp/${APP_NAME}.tar.gz ${TARGET}:~/${REMOTE_DEPLOY_DIR}/

# Deploy on server
echo "🐳 Deploying with Docker (commit: ${GIT_COMMIT})..."
ssh -i ${SSH_KEY} ${TARGET} "cd ~/${REMOTE_DEPLOY_DIR} && tar xzf ${APP_NAME}.tar.gz && rm ${APP_NAME}.tar.gz && (docker compose down 2>/dev/null || docker-compose down 2>/dev/null || true) && (docker compose up -d --build 2>/dev/null || docker-compose up -d --build) && (docker compose ps 2>/dev/null || docker-compose ps)"

# Cleanup
rm /tmp/${APP_NAME}.tar.gz

echo "✅ Deployment complete!"
echo "🌐 Application should be available at http://${TARGET#*@}:${DEPLOY_PORT}"

# Health check
echo "🏥 Running health check..."
sleep 3  # Give the server a moment to start
for i in {1..5}; do
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://${TARGET#*@}:${DEPLOY_PORT}/ 2>/dev/null || echo "000")
  if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Health check passed! Server is responding (HTTP $HTTP_CODE)"
    exit 0
  fi
  echo "⏳ Attempt $i/5: HTTP $HTTP_CODE - waiting..."
  sleep 2
done

echo "⚠️  Warning: Server may not be responding correctly (last status: HTTP $HTTP_CODE)"
echo "📋 Check logs with: ssh ${TARGET} 'docker logs mockweatherapi'"
exit 1
