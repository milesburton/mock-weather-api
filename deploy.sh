#!/bin/bash
set -e

# Self-hosted deployment script with GitHub auto-update
# This script pulls the latest code from GitHub and rebuilds the Docker container

REPO_URL="https://github.com/yourusername/home-weather-map.git"
DEPLOY_DIR="/opt/home-weather-map"
CONTAINER_NAME="homeweathermap"
IMAGE_NAME="homeweathermap:latest"
PORT=3000

echo "🚀 Starting deployment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Create deploy directory if it doesn't exist
if [ ! -d "$DEPLOY_DIR" ]; then
    echo "📁 Creating deployment directory..."
    sudo mkdir -p "$DEPLOY_DIR"
    sudo chown $USER:$USER "$DEPLOY_DIR"
fi

# Clone or update repository
cd "$DEPLOY_DIR"
if [ -d ".git" ]; then
    echo "📥 Pulling latest changes from GitHub..."
    git fetch origin
    git reset --hard origin/main
else
    echo "📥 Cloning repository..."
    git clone "$REPO_URL" .
fi

# Stop and remove existing container
if docker ps -a | grep -q "$CONTAINER_NAME"; then
    echo "🛑 Stopping existing container..."
    docker stop "$CONTAINER_NAME" || true
    docker rm "$CONTAINER_NAME" || true
fi

# Remove old image
if docker images | grep -q "^homeweathermap"; then
    echo "🗑️  Removing old image..."
    docker rmi "$IMAGE_NAME" || true
fi

# Build new image WITHOUT cache
echo "🔨 Building Docker image (no cache)..."
docker build --no-cache -t "$IMAGE_NAME" .

# Run new container
echo "🚢 Starting new container..."
docker run -d \
    --name "$CONTAINER_NAME" \
    --restart unless-stopped \
    -p "$PORT:3000" \
    -e CLAUDE_API_KEY="${CLAUDE_API_KEY}" \
    "$IMAGE_NAME"

# Wait for container to be ready
echo "⏳ Waiting for container to start..."
sleep 5

# Check if container is running
if docker ps | grep -q "$CONTAINER_NAME"; then
    echo "✅ Deployment successful!"
    echo "🌐 App is running at http://localhost:$PORT"
    echo "📊 View logs: docker logs -f $CONTAINER_NAME"
else
    echo "❌ Container failed to start. Checking logs..."
    docker logs "$CONTAINER_NAME"
    exit 1
fi
