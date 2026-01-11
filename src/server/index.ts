
import { Elysia } from 'elysia';
import { swagger } from '@elysiajs/swagger';
import { weatherRouter } from './api/weather';
import { logRequests } from './lib/logger';
import path from 'node:path';

const __dirname = import.meta.dir;
// dist and version.json are at the project root (../../ from src/server/)
const rootDir = path.join(__dirname, '..', '..');
const distDir = path.join(rootDir, 'dist');

const getVersion = async () => {
  try {
    const versionFile = await Bun.file(path.join(rootDir, 'version.json')).json();
    return {
      ...versionFile,
      serverTime: new Date().toISOString(),
      uptime: process.uptime(),
      runtime: 'bun',
      runtimeVersion: Bun.version
    };
  } catch {
    return {
      version: '1.0.0',
      commit: 'unknown',
      buildTime: new Date().toISOString(),
      serverTime: new Date().toISOString(),
      uptime: process.uptime(),
      runtime: 'bun',
      runtimeVersion: Bun.version
    };
  }
};

const app = new Elysia()
  .use(logRequests())
  .use(swagger({
    path: '/swagger',
    documentation: {
      info: {
        title: 'Mock Weather API',
        version: '1.0.0',
        description: 'Multi-protocol weather API supporting OpenWeatherMap and QWeather (HeWeather) formats for local device testing.'
      },
      tags: [
        { name: 'OpenWeatherMap', description: 'OpenWeatherMap API v2.5 endpoints' },
        { name: 'QWeather', description: 'QWeather (HeWeather) API v7 endpoints' },
        { name: 'System', description: 'System and monitoring endpoints' }
      ]
    }
  }))
  .use(weatherRouter)
  .get('/api/version', () => getVersion())
  .get('/', () => Bun.file(path.join(distDir, 'index.html')))
  .get('/assets/*', ({ params }) => Bun.file(path.join(distDir, 'assets', params['*'])));


(async () => {
  const port = process.env.PORT || 3001;
  await app.listen({ port: Number(port), hostname: '0.0.0.0' });
  console.log(`mock-weather-api API running on http://0.0.0.0:${port}`);
  setTimeout(() => {
    console.log('Server still running after 5 seconds.');
  }, 5000);
})();
