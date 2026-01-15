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
  .get('/v7/weather/now', ({ query, request }) => {
    // Emulate QWeather API v7 current weather endpoint
    const userAgent = request.headers.get('user-agent') || '';

    // EXPERIMENTAL: Progressive testing to find ESP8266 limits
    // Starting with test=1 (minimal JSON) and working up to find what works
    if (userAgent.includes('ESP8266HTTPClient')) {
      // Check for test mode in query params
      const testMode = query.test || '1';

      // Test different minimal responses to find what works
      switch (testMode) {
        case '1': // Ultra minimal - just code
          return { code: "200" };

        case '2': // Minimal with empty now object
          return { code: "200", now: {} };

        case '3': // Minimal with temp only
          return { code: "200", now: { temp: "25" } };

        case '4': // Minimal with temp and text
          return { code: "200", now: { temp: "25", text: "晴" } };

        case '5': // Add icon
          return { code: "200", now: { temp: "25", text: "晴", icon: "100" } };

        case '6': // Add more fields incrementally
          return {
            code: "200",
            now: {
              temp: "25",
              text: "晴",
              icon: "100",
              humidity: "60"
            }
          };

        case '7': // Even more complete
          return {
            code: "200",
            now: {
              temp: "25",
              text: "晴",
              icon: "100",
              humidity: "60",
              windDir: "东风",
              windScale: "2"
            }
          };

        default: // Stable empty response
          return new Response('', {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Content-Length': '0'
            }
          });
      }
    }

    // Return full weather data for normal clients
    return generateQWeatherNow(query);
  }, {
    query: t.Object({
      location: t.Optional(t.String()), // city ID or coordinates
      key: t.Optional(t.String()), // API key
      unit: t.Optional(t.String()), // m (metric) or i (imperial)
      lang: t.Optional(t.String()), // language code
      test: t.Optional(t.String()) // ESP8266 test mode (0-7)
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
  .get('/v7/weather/3d', ({ query, request }) => {
    // Emulate QWeather API v7 3-day forecast endpoint
    // PRODUCTION: Return empty body (0 bytes) for ESP8266 - Only stable response
    const userAgent = request.headers.get('user-agent') || '';

    if (userAgent.includes('ESP8266HTTPClient')) {
      return new Response('', {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': '0'
        }
      });
    }

    // Return full weather data for normal clients
    return generateQWeather3d(query);
  }, {
    query: t.Object({
      location: t.Optional(t.String()),
      key: t.Optional(t.String()),
      unit: t.Optional(t.String()),
      lang: t.Optional(t.String())
    })
  });
