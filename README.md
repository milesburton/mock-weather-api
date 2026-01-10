# homeweathermap

A local OpenWeatherMap API emulator for development and testing. Provides realistic weather data, request logging, and a real-time monitoring UI.

## Features
- OpenWeatherMap-compatible REST API
- Realistic or configurable weather data
- Request logging for all API calls
- Simple UI for real-time activity monitoring
- Bun + TypeScript + Biome
- Dev container and Docker support

## Getting Started

### Dev Container
1. Open this folder in VS Code with the Dev Containers extension.
2. The container will install Bun, Biome, and dependencies automatically.

### Local Development
1. Install [Bun](https://bun.sh/) and [Biome](https://biomejs.dev/)
2. Run `bun install`
3. Start the API server: `bun run dev`
4. Start the UI dev server (optional): `bun run dev:ui`

### Building for Production
1. Build the UI: `bun run build`
2. Start the full application: `bun run start` (builds UI and starts server on port 3000)

### Deployment
This is a full-stack application requiring a runtime environment. Deploy using:
- **Docker**: `docker build -f .appcontainer/Dockerfile -t homeweathermap .`
- **Container platforms**: Railway, Render, Fly.io, or any Docker/Node.js host
- **NOT suitable for static hosting** (Netlify, Vercel static) - requires backend runtime

### Development Scripts
- `bun run dev` - Start API server (for backend development)
- `bun run dev:ui` - Start Vite dev server (for UI development)
- `bun run test` - Run tests
- `bun run lint` - Lint code with Biome
- `bun run format` - Format code with Biome

## Project Structure
- `/api` — API route handlers
- `/ui` — Real-time monitoring UI
- `/lib` — Weather data generation logic

## License
Private/internal use only.
