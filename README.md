# Mock Weather API

A lightweight mock weather API server for local development and testing. Supports both OpenWeatherMap and QWeather (HeWeather) API formats, perfect for developing weather applications without hitting rate limits or requiring internet connectivity.

## Why Use This?

- **No API keys needed** - Start developing immediately without signing up for weather API services
- **No rate limits** - Test as much as you want without throttling
- **Offline development** - Work without internet connectivity
- **Consistent test data** - Predictable responses for reliable testing
- **Multiple API formats** - Test compatibility with different weather API providers

## Features

- **OpenWeatherMap API v2.5 compatibility** - Drop-in replacement for `/data/2.5/weather` endpoint
- **QWeather API v7 compatibility** - `/v7/weather/now` and `/v7/weather/3d` endpoints
- **Web monitoring interface** - View request logs and activity in real-time
- **Swagger API documentation** - Interactive API docs at `/swagger`
- **95%+ test coverage** - Reliable and well-tested codebase

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) 1.3 or higher

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/mock-weather-api.git
   cd mock-weather-api
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Start the development server:
   ```bash
   bun run dev
   ```

The API will be available at `http://localhost:3001`

### Quick Test

```bash
# Test OpenWeatherMap endpoint
curl "http://localhost:3001/data/2.5/weather?q=London&appid=test"

# Test QWeather endpoint
curl "http://localhost:3001/v7/weather/now?location=london&key=test"

# View API documentation
open http://localhost:3001/swagger
```

## API Endpoints

### OpenWeatherMap Compatible

- `GET /data/2.5/weather` - Current weather data
  - Query params: `q` (city name), `lat`/`lon` (coordinates), `appid` (any value)
  - Returns: OpenWeatherMap v2.5 format response

### QWeather Compatible

- `GET /v7/weather/now` - Current weather
  - Query params: `location` (city name or coordinates), `key` (any value)
  - Returns: QWeather v7 format response

- `GET /v7/weather/3d` - 3-day forecast
  - Query params: `location` (city name or coordinates), `key` (any value)
  - Returns: QWeather v7 format response

### Monitoring & Docs

- `GET /` - Web interface with request activity log
- `GET /api/version` - API version information
- `GET /api/activity` - Request activity log (JSON)
- `GET /swagger` - Interactive API documentation

## Usage Examples

### Basic HTTP Requests

```bash
# OpenWeatherMap format by city name
curl "http://localhost:3001/data/2.5/weather?q=London&appid=demo"

# OpenWeatherMap format by coordinates
curl "http://localhost:3001/data/2.5/weather?lat=51.5074&lon=-0.1278&appid=demo"

# QWeather format
curl "http://localhost:3001/v7/weather/now?location=London&key=demo"
```

### Using in Your Application

Simply point your application to `http://localhost:3001` instead of the real weather API:

```javascript
// Before: Real API
const API_URL = 'https://api.openweathermap.org';

// After: Mock API for development
const API_URL = 'http://localhost:3001';
```

### In Tests

```javascript
// Example with fetch
const response = await fetch(
  'http://localhost:3001/data/2.5/weather?q=London&appid=test'
);
const weather = await response.json();
expect(weather.name).toBe('London');
```

## Development

### Running Tests

```bash
# Run all server tests
bun test src/server/

# Run with coverage
bun run test:coverage

# Watch mode
bun run test:watch
```

### Project Structure

```
src/
├── client/          # React monitoring interface
│   ├── components/  # UI components
│   └── hooks/       # Custom React hooks
└── server/          # Elysia API server
    ├── api/         # API route handlers
    └── lib/         # Utilities and helpers
```

## Advanced Deployment

For production deployments or hardware device testing with HTTPS requirements, see:

- [Ubuntu/Docker Deployment](docs/advanced/ubuntu-docker-deployment.md) - Self-hosted deployment with auto-updates
- [HTTPS/Nginx Setup](docs/advanced/https-nginx-setup.md) - SSL support for devices requiring HTTPS

**Note:** These advanced setups are for specific use cases. For local development, the simple `bun run dev` setup is recommended.

## Tech Stack

- **Runtime**: Bun 1.3
- **Server Framework**: Elysia
- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Testing**: Vitest + React Testing Library
- **API Docs**: Swagger/OpenAPI

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT
