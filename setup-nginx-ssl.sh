#!/bin/bash

# Setup nginx SSL proxy on the server
# This should be run once after initial deployment

set -e

# Load environment variables
if [ -f .env ]; then
    set -a
    source .env
    set +a
else
    echo "❌ Error: .env file not found"
    exit 1
fi

TARGET="${DEPLOY_TARGET}"
SSH_KEY="${DEPLOY_SSH_KEY:-/root/.ssh/id_rsa}"

echo "🔐 Setting up nginx SSL proxy on ${TARGET}..."

# Check if certificates already exist
echo "📜 Checking for SSL certificates..."
CERT_EXISTS=$(ssh -i ${SSH_KEY} ${TARGET} "test -f /tmp/selfsigned.crt && echo 'yes' || echo 'no'")

if [ "$CERT_EXISTS" = "no" ]; then
    echo "🔑 Generating self-signed SSL certificate..."
    ssh -i ${SSH_KEY} ${TARGET} "sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /tmp/selfsigned.key -out /tmp/selfsigned.crt -subj '/CN=192.168.1.245'"
else
    echo "✅ SSL certificates already exist"
fi

# Copy nginx config to server
echo "📤 Transferring nginx configuration..."
scp -i ${SSH_KEY} nginx.conf ${TARGET}:/tmp/nginx-weather.conf

# Stop any existing nginx-ssl-proxy container
echo "🔄 Stopping existing nginx proxy..."
ssh -i ${SSH_KEY} ${TARGET} "docker rm -f nginx-ssl-proxy 2>/dev/null || true"

# Start nginx with proper configuration
echo "🚀 Starting nginx SSL proxy..."
ssh -i ${SSH_KEY} ${TARGET} "docker run -d \
  --name nginx-ssl-proxy \
  --restart unless-stopped \
  -p 80:80 \
  -p 443:443 \
  --network homeweathermap_default \
  -v /tmp/selfsigned.crt:/etc/nginx/ssl/selfsigned.crt:ro \
  -v /tmp/selfsigned.key:/etc/nginx/ssl/selfsigned.key:ro \
  -v /tmp/nginx-weather.conf:/etc/nginx/nginx.conf:ro \
  nginx:alpine"

echo "✅ nginx SSL proxy setup complete!"
echo "🌐 HTTP available at: http://${TARGET#*@}"
echo "🔒 HTTPS available at: https://${TARGET#*@}"
echo ""
echo "📋 Check nginx logs: ssh ${TARGET} 'docker logs nginx-ssl-proxy'"
