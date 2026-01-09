import { Elysia } from 'elysia';
import { weatherRouter } from './api/weather';
import { logRequests } from './lib/logger';

const app = new Elysia();

app.use(logRequests);
app.use(weatherRouter);

app.listen(3000, () => {
  console.log('homeweathermap API running on http://localhost:3000');
});
