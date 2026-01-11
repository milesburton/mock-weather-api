import { t, Elysia } from 'elysia';
import { generateWeather, generateQWeatherNow, generateQWeather3d } from '../lib/weather';

export const weatherRouter = new Elysia()
  .get('/data/2.5/weather', ({ query }) => {
    // Emulate OpenWeatherMap's /weather endpoint
    return generateWeather(query);
  }, {
    query: t.Object({
      q: t.Optional(t.String()), // city name
      id: t.Optional(t.String()), // city ID
      lat: t.Optional(t.String()),
      lon: t.Optional(t.String()),
      appid: t.Optional(t.String()),
      units: t.Optional(t.String()),
      lang: t.Optional(t.String())
    })
  })
  .get('/v7/weather/now', ({ query }) => {
    // Emulate QWeather API v7 current weather endpoint
    return generateQWeatherNow(query);
  }, {
    query: t.Object({
      location: t.Optional(t.String()), // city ID or coordinates
      key: t.Optional(t.String()), // API key
      unit: t.Optional(t.String()), // m (metric) or i (imperial)
      lang: t.Optional(t.String()) // language code
    })
  })
  .get('/v7/weather/now-minimal', ({ query }) => {
    // Minimal test response to debug ESP8266 issues
    return {
      code: "200",
      updateTime: "2026-01-11T12:00+08:00",
      fxLink: "http://hfx.link/2643743",
      now: {
        obsTime: "2026-01-11T12:00+08:00",
        temp: "25",
        feelsLike: "25",
        icon: "100",
        text: "晴",
        wind360: "90",
        windDir: "东风",
        windScale: "2",
        windSpeed: "10",
        humidity: "60",
        precip: "0.0",
        pressure: "1013",
        vis: "20",
        cloud: "10",
        dew: "15"
      },
      refer: {
        sources: ["QWeather"],
        license: ["QWeather Developers License"]
      }
    };
  }, {
    query: t.Object({
      location: t.Optional(t.String()),
      key: t.Optional(t.String()),
      unit: t.Optional(t.String()),
      lang: t.Optional(t.String())
    })
  })
  .get('/v7/weather/3d', ({ query }) => {
    // Emulate QWeather API v7 3-day forecast endpoint
    return generateQWeather3d(query);
  }, {
    query: t.Object({
      location: t.Optional(t.String()),
      key: t.Optional(t.String()),
      unit: t.Optional(t.String()),
      lang: t.Optional(t.String())
    })
  });
