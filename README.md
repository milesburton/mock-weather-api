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

#### Docker (Recommended for Production)

**Local/Self-Hosted Docker:**
```bash
# Build the image
docker build -t homeweathermap .

# Run the container
docker run -d -p 3000:3000 --name homeweathermap homeweathermap

# Access at http://localhost:3000
```

**Docker Compose (for persistent deployment):**
Create a `docker-compose.yml`:
```yaml
version: '3.8'
services:
  homeweathermap:
    build: .
    ports:
      - "3000:3000"
    restart: unless-stopped
```

Then run:
```bash
docker-compose up -d
```

#### Railway (Cloud Hosting - Trial/Testing Only)

⚠️ **Note**: Railway offers a 30-day trial. For production use, consider self-hosting with Docker.

**Option A: Deploy via Web**
1. Go to [railway.app](https://railway.app) and sign in
2. Click "New Project" → "Deploy from GitHub repo"
3. Select this repository: `milesburton/home-weather-map`
4. Railway will auto-detect the configuration and deploy

**Option B: Deploy via CLI**
```bash
./railway-setup.sh  # Login and link project
railway up          # Deploy
railway open        # Open in browser
```

#### Other Cloud Platforms
- **Render, Fly.io**: Any container platform with Bun/Node.js support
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
