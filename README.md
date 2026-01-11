# Mock Weather API

A multi-protocol weather API server supporting both OpenWeatherMap and QWeather (HeWeather) API formats for local device testing and development.

## Features

- **OpenWeatherMap API v2.5 compatibility** - `/data/2.5/weather` endpoint
- **QWeather API v7 compatibility** - `/v7/weather/now` and `/v7/weather/3d` endpoints  
- **HTTPS support** with self-signed certificates for device compatibility
- **Request logging and monitoring** via web interface
- **Swagger API documentation** at `/swagger`
- **Docker deployment** with nginx reverse proxy
- **95%+ test coverage** with comprehensive API and integration tests

## Quick Start

1. Install dependencies:
   ```bash
   bun install
   ```

2. Run development server:
   ```bash
   bun run dev
   ```

3. Run tests:
   ```bash
   bun test src/server/
   ```

## Deployment

See full deployment instructions in the documentation.

```bash
# Deploy application
./deploy-direct.sh

# Setup SSL proxy (one-time)
./setup-nginx-ssl.sh
```

## API Endpoints

- `GET /data/2.5/weather` - OpenWeatherMap compatible endpoint
- `GET /v7/weather/now` - QWeather current weather
- `GET /v7/weather/3d` - QWeather 3-day forecast
- `GET /api/version` - Version information
- `GET /api/activity` - Request activity log
- `GET /swagger` - API documentation

## Tech Stack

- Bun 1.3 + Elysia framework
- React 19 + TypeScript + Tailwind CSS v4
- Vitest + React Testing Library
- Docker + nginx

## License

MIT
