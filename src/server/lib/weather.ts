import { randomInt, randomFloat } from './random';

export function generateQWeatherNow(query: Record<string, string | undefined>) {
  // Generate QWeather API v7 current weather response
  const temp = randomInt(15, 30);
  const feelsLike = temp + randomInt(-3, 3);

  // Format timestamp with timezone offset like real QWeather API
  // Uses +08:00 for China Standard Time (CST) to match real API format
  const now = new Date();
  const formatWithTimezone = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}+08:00`;
  };

  return {
    code: "200",
    updateTime: formatWithTimezone(now),
    fxLink: `http://hfx.link/${query.location || '101010100'}`,
    now: {
      obsTime: formatWithTimezone(now),
      temp: temp.toString(),
      feelsLike: feelsLike.toString(),
      icon: "100",
      text: "晴",
      wind360: randomInt(0, 360).toString(),
      windDir: "东南风",
      windScale: randomInt(1, 3).toString(),
      windSpeed: randomInt(5, 20).toString(),
      humidity: randomInt(40, 80).toString(),
      precip: "0.0",
      pressure: randomInt(1000, 1020).toString(),
      vis: randomInt(10, 30).toString(),
      cloud: randomInt(0, 50).toString(),
      dew: randomInt(10, 20).toString()
    },
    refer: {
      sources: ["QWeather", "NMC", "ECMWF"],
      license: ["QWeather Developers License"]
    }
  };
}

export function generateQWeather3d(query: Record<string, string | undefined>) {
  // Generate QWeather API v7 3-day forecast response
  const now = new Date();

  // Format timestamp with timezone offset like real QWeather API
  const formatWithTimezone = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}+08:00`;
  };

  const daily = [];

  for (let i = 0; i < 3; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const tempMax = randomInt(20, 32);
    const tempMin = randomInt(10, 19);

    daily.push({
      fxDate: date.toISOString().split('T')[0],
      sunrise: "06:30",
      sunset: "18:30",
      moonrise: "19:00",
      moonset: "07:00",
      moonPhase: "满月",
      moonPhaseIcon: "804",
      tempMax: tempMax.toString(),
      tempMin: tempMin.toString(),
      iconDay: "100",
      textDay: "晴",
      iconNight: "150",
      textNight: "晴",
      wind360Day: randomInt(0, 360).toString(),
      windDirDay: "东南风",
      windScaleDay: "1-2",
      windSpeedDay: randomInt(5, 15).toString(),
      wind360Night: randomInt(0, 360).toString(),
      windDirNight: "东南风",
      windScaleNight: "1-2",
      windSpeedNight: randomInt(5, 15).toString(),
      humidity: randomInt(50, 80).toString(),
      precip: "0.0",
      pressure: randomInt(1000, 1020).toString(),
      vis: randomInt(10, 30).toString(),
      cloud: randomInt(0, 50).toString(),
      uvIndex: randomInt(3, 8).toString()
    });
  }

  return {
    code: "200",
    updateTime: formatWithTimezone(now),
    fxLink: `http://hfx.link/${query.location || '101010100'}`,
    daily,
    refer: {
      sources: ["QWeather", "NMC", "ECMWF"],
      license: ["QWeather Developers License"]
    }
  };
}

export function generateWeather(query: Record<string, string | undefined>) {
  // Generate realistic weather data (can be extended)
  const cityId = query.id ? parseInt(query.id, 10) : 123456;
  const cityName = query.q || (query.id ? `City ${query.id}` : 'Mock City');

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
    id: cityId,
    name: cityName,
    cod: 200
  };
}
