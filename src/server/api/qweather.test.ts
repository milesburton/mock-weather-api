import { describe, it, expect } from 'vitest';
import { Elysia } from 'elysia';
import { weatherRouter } from './weather';

describe('QWeather API v7 Endpoints', () => {
  const app = new Elysia().use(weatherRouter);

  describe('GET /v7/weather/now', () => {
    it('should return current weather data with valid parameters', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743&key=test123&unit=m&lang=zh')
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('code', '200');
      expect(data).toHaveProperty('updateTime');
      expect(data).toHaveProperty('fxLink');
      expect(data).toHaveProperty('now');
      expect(data).toHaveProperty('refer');
    });

    it('should return valid current weather structure', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743')
      );
      const data = await response.json();

      expect(data.now).toHaveProperty('obsTime');
      expect(data.now).toHaveProperty('temp');
      expect(data.now).toHaveProperty('feelsLike');
      expect(data.now).toHaveProperty('icon');
      expect(data.now).toHaveProperty('text');
      expect(data.now).toHaveProperty('wind360');
      expect(data.now).toHaveProperty('windDir');
      expect(data.now).toHaveProperty('windScale');
      expect(data.now).toHaveProperty('windSpeed');
      expect(data.now).toHaveProperty('humidity');
      expect(data.now).toHaveProperty('precip');
      expect(data.now).toHaveProperty('pressure');
      expect(data.now).toHaveProperty('vis');
      expect(data.now).toHaveProperty('cloud');
      expect(data.now).toHaveProperty('dew');
    });

    it('should return temperature values as strings', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743')
      );
      const data = await response.json();

      expect(typeof data.now.temp).toBe('string');
      expect(typeof data.now.feelsLike).toBe('string');
      expect(typeof data.now.humidity).toBe('string');
    });

    it('should work without optional parameters', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now')
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.code).toBe('200');
    });

    it('should include refer sources', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743')
      );
      const data = await response.json();

      expect(data.refer).toHaveProperty('sources');
      expect(data.refer).toHaveProperty('license');
      expect(Array.isArray(data.refer.sources)).toBe(true);
      expect(data.refer.sources).toContain('QWeather');
    });

    it('should use location parameter in fxLink', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=123456')
      );
      const data = await response.json();

      expect(data.fxLink).toContain('123456');
    });
  });

  describe('GET /v7/weather/3d', () => {
    it('should return 3-day forecast with valid parameters', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743&key=test123&unit=m&lang=zh')
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('code', '200');
      expect(data).toHaveProperty('updateTime');
      expect(data).toHaveProperty('fxLink');
      expect(data).toHaveProperty('daily');
      expect(data).toHaveProperty('refer');
    });

    it('should return exactly 3 days of forecast', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743')
      );
      const data = await response.json();

      expect(Array.isArray(data.daily)).toBe(true);
      expect(data.daily.length).toBe(3);
    });

    it('should return valid daily forecast structure', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743')
      );
      const data = await response.json();

      const day = data.daily[0];
      expect(day).toHaveProperty('fxDate');
      expect(day).toHaveProperty('sunrise');
      expect(day).toHaveProperty('sunset');
      expect(day).toHaveProperty('tempMax');
      expect(day).toHaveProperty('tempMin');
      expect(day).toHaveProperty('iconDay');
      expect(day).toHaveProperty('textDay');
      expect(day).toHaveProperty('iconNight');
      expect(day).toHaveProperty('textNight');
      expect(day).toHaveProperty('humidity');
      expect(day).toHaveProperty('pressure');
      expect(day).toHaveProperty('uvIndex');
    });

    it('should return temperature values as strings', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743')
      );
      const data = await response.json();

      expect(typeof data.daily[0].tempMax).toBe('string');
      expect(typeof data.daily[0].tempMin).toBe('string');
    });

    it('should have valid date format in fxDate', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743')
      );
      const data = await response.json();

      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      data.daily.forEach((day: any) => {
        expect(day.fxDate).toMatch(datePattern);
      });
    });

    it('should return sequential dates', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743')
      );
      const data = await response.json();

      const today = new Date();
      const expectedDate = today.toISOString().split('T')[0];
      expect(data.daily[0].fxDate).toBe(expectedDate);
    });

    it('should work without optional parameters', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d')
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.code).toBe('200');
      expect(data.daily.length).toBe(3);
    });
  });

  describe('ESP8266 Device Handling', () => {
    it('should return test=1 (minimal JSON) by default for ESP8266HTTPClient on /now', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743', {
          headers: { 'User-Agent': 'ESP8266HTTPClient/1.0' }
        })
      );

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toEqual({ code: "200" });
    });

    it('should return empty body for ESP8266HTTPClient when test=0', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743&test=0', {
          headers: { 'User-Agent': 'ESP8266HTTPClient/1.0' }
        })
      );

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8');
      expect(response.headers.get('Content-Length')).toBe('0');

      const text = await response.text();
      expect(text).toBe('');
    });

    it('should return JSON data for non-ESP8266 clients on /now', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743', {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        })
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('code', '200');
    });

    it('should return empty body for ESP8266HTTPClient on /3d', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743', {
          headers: { 'User-Agent': 'ESP8266HTTPClient/1.0' }
        })
      );

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8');
      expect(response.headers.get('Content-Length')).toBe('0');

      const text = await response.text();
      expect(text).toBe('');
    });

    it('should return full data for non-ESP8266 clients on /3d', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743', {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        })
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('code', '200');
      expect(data).toHaveProperty('daily');
      expect(data.daily.length).toBe(3);
    });
  });

  describe('ESP8266 Experimental Test Modes', () => {
    it('should support test parameter for ESP8266 (test=4 example)', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?test=4', {
          headers: { 'User-Agent': 'ESP8266HTTPClient/1.0' }
        })
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('code', '200');
      expect(data).toHaveProperty('now');
      expect(data.now).toHaveProperty('temp');
      expect(data.now).toHaveProperty('text');
    });

    it('should ignore test parameter for non-ESP8266 clients', async () => {
      const response = await app.handle(
        new Request('http://localhost/v7/weather/now?test=4', {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        })
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      // Should return full weather data, not minimal test response
      expect(data).toHaveProperty('updateTime');
      expect(data).toHaveProperty('fxLink');
      expect(data).toHaveProperty('refer');
      expect(data.now).toHaveProperty('obsTime');
      expect(data.now).toHaveProperty('wind360');
    });
  });

  describe('QWeather API Integration', () => {
    it('should handle weather station request pattern', async () => {
      const nowResponse = await app.handle(
        new Request('http://localhost/v7/weather/now?location=2643743&key=asdasdsa&unit=m&lang=zh')
      );
      const nowData = await nowResponse.json();

      expect(nowResponse.status).toBe(200);
      expect(nowData.code).toBe('200');

      const forecastResponse = await app.handle(
        new Request('http://localhost/v7/weather/3d?location=2643743&key=asdasdsa&unit=m&lang=zh')
      );
      const forecastData = await forecastResponse.json();

      expect(forecastResponse.status).toBe(200);
      expect(forecastData.code).toBe('200');
    });

    it('should accept any API key without validation', async () => {
      const keys = ['test', 'asdasdsa', '12345', '', undefined];

      for (const key of keys) {
        const url = key !== undefined
          ? `http://localhost/v7/weather/now?location=2643743&key=${key}`
          : 'http://localhost/v7/weather/now?location=2643743';

        const response = await app.handle(new Request(url));
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.code).toBe('200');
      }
    });
  });
});
