
import { Elysia } from 'elysia';
import { swagger } from '@elysiajs/swagger';
import { weatherRouter } from './api/weather';
import { logRequests } from './lib/logger';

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
  .use(weatherRouter);


(async () => {
  await app.listen(3000);
  console.log('homeweathermap API running on http://localhost:3000');
  setTimeout(() => {
    console.log('Server still running after 5 seconds.');
  }, 5000);
})();
