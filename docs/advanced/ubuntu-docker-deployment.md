# Ubuntu/Docker Deployment Guide

This guide explains how to deploy the Mock Weather API on a self-hosted Ubuntu server using Docker. This setup is designed for deploying from a development environment (like a devcontainer) to a production server on your local network.

## Use Case

This deployment method is specifically for:
- Deploying to an Ubuntu server running Docker on your local network
- Automated deployment from a development environment via SSH
- Running the mock API as a persistent service with Docker

**Note:** For simple local development, use `bun run dev`. This deployment setup is for running the API as a service on a dedicated server.

## Prerequisites

### On Your Development Machine
- Git repository with the project
- SSH access to your target server
- Bun installed (for building)

### On Your Target Server
- Ubuntu/Debian Linux server
- Docker and Docker Compose installed
- SSH access configured
- Port available for the API (default: 3002)

## Quick Start

### 1. Configure Deployment Settings

Copy the environment example file:

```bash
cp .env.example .env
```

Edit `.env` with your server details:

```bash
# SSH target for deployment (user@hostname or user@ip)
DEPLOY_TARGET=user@192.168.1.100

# Deployment directory on remote server (relative to home directory)
DEPLOY_DIR=mockweatherapi

# Application port on remote server
DEPLOY_PORT=3002

# SSH key path (optional, defaults to ~/.ssh/id_rsa)
# DEPLOY_SSH_KEY=/path/to/ssh/key
```

### 2. Run Deployment

From your development environment:

```bash
./deploy-direct.sh
```

This script will:
1. Build the application locally
2. Create a deployment package
3. Transfer files to your server via SSH
4. Deploy using Docker Compose
5. Run a health check

The API will be available at `http://YOUR_SERVER_IP:3002`

## Deployment Methods

### Method 1: Direct Deployment (Recommended)

Uses [deploy-direct.sh](../../deploy-direct.sh) to deploy from your dev environment:

```bash
./deploy-direct.sh
```

Benefits:
- Builds locally in dev environment where all tools are available
- Fast deployment via SSH
- Automatic health checks
- No need to clone repo on server

### Method 2: Watch and Auto-Deploy

For active development, use [watch-and-deploy.sh](../../watch-and-deploy.sh) to automatically deploy on file changes:

```bash
./watch-and-deploy.sh
```

This watches the `src/` directory and automatically deploys when you save changes.

### Method 3: Server-Side Deployment

If you prefer to build on the server:

```bash
# On your server
git clone https://github.com/yourusername/mock-weather-api.git
cd mock-weather-api

# Deploy with Docker Compose
docker compose up -d --build
```

## Configuration

### Environment Variables

The application supports these environment variables:

- `PORT` - Port to run on (default: 3001)

Configure these in [docker-compose.yml](../../docker-compose.yml) if needed.

### Customization

Edit [deploy-direct.sh](../../deploy-direct.sh) to customize:
- APP_NAME (line 21)
- REMOTE_DEPLOY_DIR (line 22)
- DEPLOY_PORT (line 23)

Or set them in your `.env` file:
- `DEPLOY_TARGET` - SSH target
- `DEPLOY_DIR` - Directory on remote server
- `DEPLOY_PORT` - Port for the application
- `DEPLOY_SSH_KEY` - Path to SSH key

## Docker Compose Setup

The [docker-compose.yml](../../docker-compose.yml) file configures:
- Container name: `mockweatherapi`
- Port mapping: `3002:3001` (host:container)
- Restart policy: `unless-stopped`
- Bun runtime with production dependencies

To modify the setup, edit [docker-compose.yml](../../docker-compose.yml).

## Useful Commands

### On Your Development Machine

```bash
# Deploy to server
./deploy-direct.sh

# Watch and auto-deploy on changes
./watch-and-deploy.sh

# Check deployment status via SSH
ssh user@192.168.1.100 'docker ps | grep mockweatherapi'
```

### On Your Server

```bash
# View logs
docker logs -f mockweatherapi

# Restart container
docker compose restart

# Stop container
docker compose down

# Rebuild and restart
docker compose up -d --build

# Check container status
docker compose ps
```

## Troubleshooting

### SSH Connection Issues

```bash
# Test SSH connection
ssh user@192.168.1.100 echo "Connection successful"

# Check SSH key permissions
chmod 600 ~/.ssh/id_rsa

# Use specific SSH key
export DEPLOY_SSH_KEY=/path/to/key
./deploy-direct.sh
```

### Container Won't Start

```bash
# Check logs on server
ssh user@192.168.1.100 'docker logs mockweatherapi'

# Check if port is already in use
ssh user@192.168.1.100 'sudo lsof -i :3002'

# Verify Docker is running
ssh user@192.168.1.100 'docker ps'
```

### Build Failures

```bash
# Clean Docker build cache on server
ssh user@192.168.1.100 'docker builder prune -a -f'

# Remove old containers and images
ssh user@192.168.1.100 'docker system prune -a -f'

# Rebuild locally and deploy
bun run build
./deploy-direct.sh
```

### Health Check Failures

The deployment script runs health checks after deployment. If they fail:

```bash
# Check if container is running
ssh user@192.168.1.100 'docker ps | grep mockweatherapi'

# Check application logs
ssh user@192.168.1.100 'docker logs mockweatherapi'

# Test endpoint manually
curl http://192.168.1.100:3002/api/version
```

## Security Notes

- Keep your SSH keys secure
- Use SSH key-based authentication (not passwords)
- Consider setting up a firewall to restrict access to the API port
- Use HTTPS in production (see [HTTPS/Nginx Setup](https-nginx-setup.md))
- Don't expose the API to the public internet unless needed

## Network Configuration

### Local Network Access

The API runs on your local network and can be accessed by:
- Other computers on the same network
- IoT devices (like weather displays)
- Mobile devices on your WiFi

Example URLs:
- Development: `http://localhost:3001`
- Production server: `http://192.168.1.100:3002`

### Port Forwarding (Optional)

To access from outside your network, configure port forwarding on your router:
- External port: 3002
- Internal IP: Your server's IP (e.g., 192.168.1.100)
- Internal port: 3002

**Warning:** Only do this if you need external access and understand the security implications.

## Updating the App

To update to the latest version:

```bash
# Pull latest changes in your dev environment
git pull origin main

# Deploy updated version
./deploy-direct.sh
```

The deployment script automatically includes the git commit hash in the build for tracking.
