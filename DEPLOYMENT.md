# Self-Hosted Deployment Guide

This guide explains how to deploy Home Weather Map on your own server with automatic updates from GitHub.

## Prerequisites

- A Linux server (Ubuntu, Debian, etc.)
- Docker installed
- Git installed
- Your GitHub repository URL
- Claude API key

## Quick Start

### 1. Initial Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/home-weather-map.git
cd home-weather-map

# Set your Claude API key
export CLAUDE_API_KEY="your-api-key-here"

# Update the deploy.sh script with your GitHub repository URL
# Edit line 7: REPO_URL="https://github.com/yourusername/home-weather-map.git"

# Run the deployment script
./deploy.sh
```

The app will be available at `http://localhost:3000`

### 2. Enable Auto-Updates (Optional)

To automatically check for updates from GitHub every hour:

```bash
# Copy systemd files
sudo cp homeweathermap-update.service /etc/systemd/system/
sudo cp homeweathermap-update.timer /etc/systemd/system/

# Edit the service file to set your API key
sudo nano /etc/systemd/system/homeweathermap-update.service
# Change: Environment="CLAUDE_API_KEY=your_api_key_here"

# Enable and start the timer
sudo systemctl daemon-reload
sudo systemctl enable homeweathermap-update.timer
sudo systemctl start homeweathermap-update.timer

# Check timer status
sudo systemctl status homeweathermap-update.timer
```

## Manual Deployment

If you prefer to deploy manually without the script:

```bash
# Pull latest changes
git pull origin main

# Build without cache
docker build --no-cache -t homeweathermap:latest .

# Stop old container
docker stop homeweathermap || true
docker rm homeweathermap || true

# Start new container
docker run -d \
    --name homeweathermap \
    --restart unless-stopped \
    -p 3000:3000 \
    -e CLAUDE_API_KEY="your-api-key-here" \
    homeweathermap:latest
```

## Useful Commands

```bash
# View logs
docker logs -f homeweathermap

# Restart container
docker restart homeweathermap

# Stop container
docker stop homeweathermap

# Check if updates are running
sudo systemctl list-timers

# Manually trigger an update
sudo systemctl start homeweathermap-update.service

# View update logs
sudo journalctl -u homeweathermap-update.service -f
```

## Configuration

### Environment Variables

- `CLAUDE_API_KEY` - Your Anthropic Claude API key (required)
- `PORT` - Port to run on (default: 3000)

### Customization

Edit [deploy.sh](deploy.sh) to customize:
- Repository URL (line 7)
- Deploy directory (line 8)
- Container name (line 9)
- Port (line 11)

## Troubleshooting

### Container won't start

```bash
# Check logs
docker logs homeweathermap

# Check if port is already in use
sudo lsof -i :3000
```

### Updates not working

```bash
# Check timer status
sudo systemctl status homeweathermap-update.timer

# Check service logs
sudo journalctl -u homeweathermap-update.service -n 50
```

### Build cache issues

The deployment script uses `--no-cache` to ensure fresh builds. If you still have issues:

```bash
# Clean up all Docker build cache
docker builder prune -a -f

# Remove all stopped containers and unused images
docker system prune -a -f
```

## Security Notes

- Keep your `CLAUDE_API_KEY` secure
- Don't commit API keys to Git
- Consider using a reverse proxy (nginx) with HTTPS
- Set up firewall rules to restrict access if needed

## Updating the App

The auto-update timer will check GitHub every hour. To manually trigger:

```bash
sudo systemctl start homeweathermap-update.service
```

Or just run the deployment script again:

```bash
./deploy.sh
```
