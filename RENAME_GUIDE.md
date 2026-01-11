# GitHub Repository Rename Guide

This guide will help you rename the GitHub repository from `home-weather-map` to `mock-weather-api`.

## Steps to Rename on GitHub

### 1. Rename the Repository

1. Go to your GitHub repository: `https://github.com/YOUR_USERNAME/home-weather-map`
2. Click on **Settings** (top right of the repository page)
3. Under **Repository name**, change `home-weather-map` to `mock-weather-api`
4. Click **Rename**

GitHub will automatically:
- Set up redirects from the old URL to the new one
- Update all references in issues, pull requests, etc.

### 2. Update Your Local Repository

After renaming on GitHub, update your local clone:

```bash
# Update the remote URL
git remote set-url origin https://github.com/YOUR_USERNAME/mock-weather-api.git

# Or if using SSH
git remote set-url origin git@github.com:YOUR_USERNAME/mock-weather-api.git

# Verify the new URL
git remote -v
```

### 3. Update Deployment Configuration

If you have the repository cloned on your deployment server, update it there too:

```bash
# SSH into your server
ssh miles@192.168.1.245

# Navigate to the deployment directory
cd ~/homeweathermap

# Update the remote URL
git remote set-url origin https://github.com/YOUR_USERNAME/mock-weather-api.git

# Optionally rename the directory (not required, but cleaner)
cd ~
mv homeweathermap mock-weather-api
```

### 4. Update .env File (if needed)

If your `.env` file references the old directory name:

```bash
# Update DEPLOY_DIR in .env
DEPLOY_DIR=mock-weather-api
```

### 5. Redeploy

After renaming, do a fresh deployment to ensure everything uses the new names:

```bash
./deploy-direct.sh
./setup-nginx-ssl.sh
```

## What Gets Updated Automatically

GitHub automatically handles:
- ✅ Repository URL redirects
- ✅ Clone URLs
- ✅ Issue references
- ✅ Pull request links
- ✅ GitHub Pages (if used)
- ✅ API endpoints

## What You Need to Update Manually

You need to manually update:
- ❌ Local git remotes (`git remote set-url`)
- ❌ CI/CD configurations
- ❌ External documentation links
- ❌ Package manager registrations (npm, etc.)
- ❌ Deployment server clones

## Docker Containers

The old Docker containers will continue to run with the old name. To fully migrate:

```bash
# On the deployment server
ssh miles@192.168.1.245

# Stop and remove old containers
docker stop homeweathermap nginx-ssl-proxy
docker rm homeweathermap nginx-ssl-proxy

# Pull the new code
cd ~/mock-weather-api
git pull

# Redeploy with new names
docker-compose up -d --build

# Setup nginx with new container name
docker run -d \
  --name nginx-ssl-proxy \
  --restart unless-stopped \
  -p 80:80 \
  -p 443:443 \
  --network mockweatherapi_default \
  -v /tmp/selfsigned.crt:/etc/nginx/ssl/selfsigned.crt:ro \
  -v /tmp/selfsigned.key:/etc/nginx/ssl/selfsigned.key:ro \
  -v /tmp/nginx-weather.conf:/etc/nginx/nginx.conf:ro \
  nginx:alpine
```

## Verification

After renaming, verify everything works:

```bash
# Test the API
curl http://192.168.1.245:3002/api/version

# Check containers
ssh miles@192.168.1.245 'docker ps'

# Test HTTPS
curl -k https://192.168.1.245/v7/weather/now?location=2643743

# Check weather station is still working
ssh miles@192.168.1.245 'docker logs nginx-ssl-proxy | grep 192.168.1.130 | tail -5'
```

## Rollback (if needed)

If something goes wrong, you can temporarily revert:

```bash
# Revert local remote
git remote set-url origin https://github.com/YOUR_USERNAME/home-weather-map.git

# GitHub redirects should still work
```

## Notes

- GitHub maintains redirects for at least a few years
- Old links will continue to work due to automatic redirects
- Docker Compose networks use the directory name by default, so they'll change from `homeweathermap_default` to `mockweatherapi_default`
- The deployment will create new containers with the new names
