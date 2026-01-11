import { t, Elysia } from 'elysia';
import { generateWeather } from '../lib/weather';

export const weatherRouter = new Elysia()
  .get('/data/2.5/weather', ({ query }) => {
    // Emulate OpenWeatherMap's /weather endpoint
    return generateWeather(query);
  }, {
    query: t.Object({
      q: t.Optional(t.String()), // city name
      lat: t.Optional(t.String()),
      lon: t.Optional(t.String()),
      appid: t.Optional(t.String()),
      units: t.Optional(t.String()),
      lang: t.Optional(t.String())
    })
  });
