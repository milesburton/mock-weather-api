import { describe, it, expect } from 'vitest';
import { Elysia } from 'elysia';
import { weatherRouter } from './weather';

describe('weatherRouter', () => {
  const app = new Elysia().use(weatherRouter);

  it('should return weather data for valid city query', async () => {
    const response = await app.handle(
      new Request('http://localhost/data/2.5/weather?q=London')
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('coord');
    expect(data).toHaveProperty('main');
    expect(data).toHaveProperty('weather');
    expect(data.name).toBe('London');
  });

  it('should return weather data for coordinates', async () => {
    const response = await app.handle(
      new Request('http://localhost/data/2.5/weather?lat=51.5074&lon=-0.1278')
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('coord');
    expect(data.coord.lat).toBe(51.5074);
    expect(data.coord.lon).toBe(-0.1278);
  });

  it('should return weather data with all required fields', async () => {
    const response = await app.handle(
      new Request('http://localhost/data/2.5/weather?q=London')
    );
    const data = await response.json();

    expect(data).toHaveProperty('coord');
    expect(data).toHaveProperty('weather');
    expect(data).toHaveProperty('base');
    expect(data).toHaveProperty('main');
    expect(data).toHaveProperty('visibility');
    expect(data).toHaveProperty('wind');
    expect(data).toHaveProperty('clouds');
    expect(data).toHaveProperty('dt');
    expect(data).toHaveProperty('sys');
    expect(data).toHaveProperty('timezone');
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('name');
    expect(data).toHaveProperty('cod');
  });

  it('should handle multiple city queries', async () => {
    const cities = ['London', 'Paris', 'Tokyo', 'NewYork'];

    for (const city of cities) {
      const response = await app.handle(
        new Request(`http://localhost/data/2.5/weather?q=${city}`)
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.name).toBe(city);
    }
  });

  it('should return temperature in Kelvin (realistic values)', async () => {
    const response = await app.handle(
      new Request('http://localhost/data/2.5/weather?q=London')
    );
    const data = await response.json();

    // Temperature should be in Kelvin (reasonable range 200-350K = -73°C to 77°C)
    expect(data.main.temp).toBeGreaterThan(200);
    expect(data.main.temp).toBeLessThan(350);
    expect(data.main.feels_like).toBeGreaterThan(200);
    expect(data.main.feels_like).toBeLessThan(350);
  });

  it('should return weather array with description', async () => {
    const response = await app.handle(
      new Request('http://localhost/data/2.5/weather?q=London')
    );
    const data = await response.json();

    expect(Array.isArray(data.weather)).toBe(true);
    expect(data.weather.length).toBeGreaterThan(0);
    expect(data.weather[0]).toHaveProperty('description');
    expect(data.weather[0]).toHaveProperty('main');
  });

  it('should return weather data for city ID', async () => {
    const response = await app.handle(
      new Request('http://localhost/data/2.5/weather?id=2643743')
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('coord');
    expect(data).toHaveProperty('main');
    expect(data).toHaveProperty('weather');
    expect(data.id).toBe(2643743);
    expect(data.name).toBe('City 2643743');
  });

  it('should accept appid, units, and lang parameters', async () => {
    const response = await app.handle(
      new Request('http://localhost/data/2.5/weather?id=2643743&appid=6f5a19c1cd92133ec6debc4730c4450b&units=metric&lang=zh_cn')
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('cod');
    expect(data.cod).toBe(200);
  });
});
