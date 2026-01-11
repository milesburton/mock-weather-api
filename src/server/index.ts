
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
    return versionFile;
  } catch {
    return { version: '1.0.0', commit: 'unknown', buildTime: new Date().toISOString() };
  }
};

const app = new Elysia()
  .use(logRequests())
  .use(swagger({
    path: '/swagger',
    documentation: {
      info: {
        title: 'Home Weather Map API',
        version: '1.0.0',
        description: 'OpenWeatherMap-compatible API for local device testing.'
      }
    }
  }))
  .use(weatherRouter)
  .get('/api/version', () => getVersion())
  .get('/', () => Bun.file(path.join(distDir, 'index.html')))
  .get('/assets/*', ({ params }) => Bun.file(path.join(distDir, 'assets', params['*'])));


(async () => {
  const port = process.env.PORT || 3001;
  await app.listen({ port: Number(port), hostname: '0.0.0.0' });
  console.log(`homeweathermap API running on http://0.0.0.0:${port}`);
  setTimeout(() => {
    console.log('Server still running after 5 seconds.');
  }, 5000);
})();
