# ESP8266 Investigation Infrastructure

This folder contains the nginx and Docker infrastructure used during the ESP8266 firmware bug investigation.

## Files

- **nginx.conf** - Nginx configuration used to test ESP8266 device behavior by:
  - Returning HTTP 503 for specific devices (Device 1 & 2)
  - Proxying requests for Device 3 to backend with empty body response
  - Providing HTTPS/SSL support for devices requiring secure connections

- **docker-compose.nginx.yml** - Docker Compose setup for running nginx SSL proxy alongside the mock weather API

- **setup-nginx-ssl.sh** - Shell script to deploy nginx SSL proxy to remote server with self-signed certificates

## Purpose

These files were used to:
1. Test different HTTP response strategies for crashing ESP8266 devices
2. Provide HTTPS endpoints (devices required SSL)
3. Isolate device-specific behavior through IP-based routing
4. Validate the empty body workaround that ultimately solved the crash issue

## Configuration

Server connection details are stored in the `.env` file at the project root. Copy `.env.example` to `.env` and configure:

```bash
# .env
DEPLOY_TARGET=user@your-server-ip  # API server
DEPLOY_DIR=mock-weather-api
DEPLOY_PORT=8000
APP_NAME=mock-weather-api
```

The API server runs on **your-server-ip**. ESP8266 devices should be configured to point to this server.

## Note

IP addresses and usernames in example configurations have been sanitized. See `.env` for actual values.

See [../docs/ESP8266-FIRMWARE-BUG.md](../docs/ESP8266-FIRMWARE-BUG.md) for full investigation details.
