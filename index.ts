
import { Elysia } from 'elysia';
import { swagger } from '@elysiajs/swagger';
import { staticPlugin } from '@elysiajs/static';
import { weatherRouter } from './api/weather';
import { claudeRouter } from './api/claude';
import { logRequests } from './lib/logger';
import path from 'node:path';

const __dirname = import.meta.dir;

const app = new Elysia()
  .use(logRequests())
  .use(weatherRouter)
  .use(claudeRouter)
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
  .use(staticPlugin({
    assets: path.join(__dirname, 'dist'),
    prefix: '/',
    alwaysStatic: false
  }));


(async () => {
  const port = process.env.PORT || 3000;
  await app.listen({ port: Number(port), hostname: '0.0.0.0' });
  console.log(`homeweathermap API running on http://0.0.0.0:${port}`);
  setTimeout(() => {
    console.log('Server still running after 5 seconds.');
  }, 5000);
})();
