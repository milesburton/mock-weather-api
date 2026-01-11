import { randomInt, randomFloat } from './random';

export function generateWeather(query: Record<string, string | undefined>) {
  // Generate realistic weather data (can be extended)
  return {
    coord: {
      lon: query.lon ? parseFloat(query.lon) : randomFloat(-180, 180),
      lat: query.lat ? parseFloat(query.lat) : randomFloat(-90, 90)
    },
    weather: [
      {
        id: 800,
        main: 'Clear',
        description: 'clear sky',
        icon: '01d'
      }
    ],
    base: 'stations',
    main: {
      temp: randomFloat(270, 310),
      feels_like: randomFloat(270, 310),
      temp_min: randomFloat(270, 310),
      temp_max: randomFloat(270, 310),
      pressure: randomInt(980, 1050),
      humidity: randomInt(10, 100)
    },
    visibility: randomInt(5000, 10000),
    wind: {
      speed: randomFloat(0, 10),
      deg: randomInt(0, 360)
    },
    clouds: {
      all: randomInt(0, 100)
    },
    dt: Math.floor(Date.now() / 1000),
    sys: {
      country: 'US',
      sunrise: Math.floor(Date.now() / 1000) - 3600,
      sunset: Math.floor(Date.now() / 1000) + 3600
    },
    timezone: 0,
    id: 123456,
    name: query.q || 'Mock City',
    cod: 200
  };
}
