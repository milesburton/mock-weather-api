# homeweathermap

![Tests](https://github.com/milesburton/home-weather-map/workflows/Tests/badge.svg)
![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)
![Bun](https://img.shields.io/badge/bun-%23000000.svg?style=flat&logo=bun&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB)
![License](https://img.shields.io/badge/license-Private-red)

A local OpenWeatherMap API emulator for development and testing. Provides realistic weather data, request logging, and a real-time monitoring UI.

## Features
- OpenWeatherMap-compatible REST API
- Realistic or configurable weather data
- Request logging for all API calls
- Simple UI for real-time activity monitoring
- Bun + TypeScript + Biome
- Dev container and Docker support
- **100% test coverage with automated CI**

## Getting Started

### Dev Container
1. Open this folder in VS Code with the Dev Containers extension.
2. The container will install Bun, Biome, and dependencies automatically.


### Local Development
1. Install [Bun](https://bun.sh/) and [Biome](https://biomejs.dev/)
2. Run `bun install`
3. Set your Claude API key: `export CLAUDE_API_KEY=sk-ant-...`
4. Start the API server: `bun run dev`
5. Start the UI dev server (optional): `bun run dev:ui`

### Building for Production
1. Build the UI: `bun run build`
2. Start the full application: `bun run start` (builds UI and starts server on port 3000)

### Deployment

#### Self-Hosted with Auto-Updates (Recommended)

Deploy to your own server with automatic updates from GitHub:

```bash
# Quick deployment (pulls latest code and rebuilds without cache)
./deploy.sh

# Set up automatic hourly updates (optional)
sudo cp homeweathermap-update.service /etc/systemd/system/
sudo cp homeweathermap-update.timer /etc/systemd/system/
sudo systemctl enable --now homeweathermap-update.timer
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed self-hosting instructions.

#### Docker (Manual Deployment)

**Local/Self-Hosted Docker:**
```bash
# Build the image (no cache to ensure fresh binaries)
docker build --no-cache -t homeweathermap .

# Run the container
docker run -d \
  -p 3000:3000 \
  -e CLAUDE_API_KEY="your-api-key" \
  --name homeweathermap \
  --restart unless-stopped \
  homeweathermap

# Access at http://localhost:3000
```

**Docker Compose:**
Create a `docker-compose.yml`:
```yaml
version: '3.8'
services:
  homeweathermap:
    build:
      context: .
      args:
        - no-cache
    ports:
      - "3000:3000"
    environment:
      - CLAUDE_API_KEY=${CLAUDE_API_KEY}
    restart: unless-stopped
```

Then run:
```bash
docker-compose up -d
```
## Claude API Usage

The backend exposes a Claude chat endpoint:

POST `/claude/chat`

Body:
```json
{
  "prompt": "Your prompt here"
}
```

Returns:
```json
{
  "result": "Claude's response"
}
```

You must set the `CLAUDE_API_KEY` environment variable for Claude API access.

#### Other Cloud Platforms
- **Render, Fly.io**: Any container platform with Bun/Node.js support
- **NOT suitable for static hosting** (Netlify, Vercel static) - requires backend runtime

### Development Scripts
- `bun run dev` - Start API server (for backend development)
- `bun run dev:ui` - Start Vite dev server (for UI development)
- `bun run test` - Run tests with 100% coverage enforcement
- `bun run test --coverage` - Run tests and show coverage report
- `bun run lint` - Lint code with Biome
- `bun run format` - Format code with Biome

### Testing & CI

This project maintains **100% test coverage** with automated testing via GitHub Actions:
- All tests run automatically on every push and pull request
- Coverage is enforced at 100% - builds fail if coverage drops
- See [.github/workflows/test.yml](.github/workflows/test.yml) for CI configuration

Run tests locally:
```bash
bun test                # Run all tests
bun test --coverage     # Show coverage report
```

## Project Structure
- `/api` — API route handlers
- `/ui` — Real-time monitoring UI
- `/lib` — Weather data generation logic

## License
Private/internal use only.
