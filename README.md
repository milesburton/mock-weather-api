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
3. Start the server: `bun run dev`

## Project Structure
- `/api` — API route handlers
- `/ui` — Real-time monitoring UI
- `/lib` — Weather data generation logic

## License
Private/internal use only.
