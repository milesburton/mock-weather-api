# HTTPS Setup with Nginx (For Hardware Devices)

This guide explains how to set up HTTPS support using nginx as a reverse proxy. This is specifically useful if you're testing with hardware devices that require HTTPS connections, such as certain IoT weather displays or embedded devices.

## Use Case

Some hardware devices (like certain Chinese mini weather display kits) only support HTTPS endpoints and cannot be configured to use HTTP. If you're testing with such devices, you'll need to set up SSL/TLS encryption using nginx.

**Note:** For general development and testing, HTTPS is not required. The mock API works perfectly over HTTP for most use cases.

## Prerequisites

- Docker and Docker Compose installed
- The mock-weather-api already running
- Basic understanding of SSL certificates

## Quick Setup

The project includes a setup script that handles everything:

```bash
./setup-nginx-ssl.sh
```

This script will:
1. Generate self-signed SSL certificates
2. Create nginx configuration
3. Start nginx reverse proxy with Docker Compose
4. Configure nginx to proxy HTTPS (port 443) to your API (port 3001)

## Manual Setup

If you prefer to set up manually:

### 1. Generate Self-Signed Certificate

```bash
mkdir -p ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/nginx-selfsigned.key \
  -out ssl/nginx-selfsigned.crt \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
```

### 2. Start Nginx Proxy

```bash
docker-compose -f docker-compose.nginx.yml up -d
```

### 3. Configure Your Device

Point your device to:
- HTTPS URL: `https://YOUR_SERVER_IP`
- The device will need to accept self-signed certificates

## Configuration Files

The nginx configuration is in [nginx.conf](../../nginx.conf) and the Docker Compose setup is in [docker-compose.nginx.yml](../../docker-compose.nginx.yml).

## Troubleshooting

### Certificate Trust Issues

Self-signed certificates will show warnings. For hardware devices:
- Most devices have an option to "accept" or "ignore" certificate warnings
- Some devices can be configured to skip certificate validation
- Check your device's documentation for SSL/TLS settings

### Port Conflicts

If port 443 is already in use:
1. Stop any existing nginx: `sudo systemctl stop nginx`
2. Or modify [docker-compose.nginx.yml](../../docker-compose.nginx.yml) to use a different port

### Verify Setup

```bash
# Check if nginx is running
docker-compose -f docker-compose.nginx.yml ps

# Test HTTPS endpoint (ignore certificate warning)
curl -k https://localhost/api/version

# View nginx logs
docker-compose -f docker-compose.nginx.yml logs -f
```

## Production Use

**Important:** Self-signed certificates are fine for local testing but should not be used in production. For production deployments:

- Use Let's Encrypt for free trusted certificates
- Use a proper domain name
- Follow standard nginx SSL best practices
- Consider using a service like Cloudflare for SSL termination

## Alternative Solutions

If you control the device firmware/software:
- Modify the device to support HTTP
- Add your self-signed certificate to the device's trust store
- Use a local certificate authority (CA)
