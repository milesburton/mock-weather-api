import { describe, it, expect } from 'vitest';
import { generateWeather } from '../lib/weather';


describe('generateWeather', () => {
  it('should return weather data with default values if no query', () => {
    const data = generateWeather({});
    expect(data).toHaveProperty('coord');
    expect(data).toHaveProperty('main');
    expect(data).toHaveProperty('weather');
    expect(data.weather[0].main).toBeTypeOf('string');
  });

  it('should use lat/lon from query if provided', () => {
    const data = generateWeather({ lat: '10', lon: '20' });
    expect(data.coord.lat).toBeCloseTo(10);
    expect(data.coord.lon).toBeCloseTo(20);
  });
});
