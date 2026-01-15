# Mock Weather API

A lightweight mock weather API server that emulates OpenWeatherMap and QWeather (HeWeather) APIs. Perfect for local development, testing, and working around buggy IoT devices.

**Bonus**: Includes a complete investigation into ESP8266 weather clock firmware bugs! 🔍

---

## 🚀 Quick Start

```bash
# Install dependencies
bun install

# Start the server
bun run dev

# Test it out
curl "http://localhost:3001/v7/weather/now?location=London"
```

That's it! You now have a working weather API at `http://localhost:3001`

---

## 🎉 ESP8266 Weather Clock Rescue Mission

**Does your ESP8266 weather clock keep crashing?** (56dz.com / TJ-56-654 / Weather CLK V3.2)

We spent 16 hours debugging this so you don't have to! Complete firmware extraction, root cause analysis, and working solution included.

### The 5-Minute Fix

Your device crashes due to a firmware memory allocation bug. Configure your device to point to this API, which returns an empty HTTP 200 response (0 bytes). Device will show "no_init" error but **stay stable** - no more crashes!

### The Full Investigation

We didn't just find a workaround - we dumped the firmware, extracted 8,489 strings, and identified the exact bug:

- 🔍 **Root cause**: `DynamicJsonDocument(2048)` allocation fails after WiFi/TLS init
- 🧬 **Firmware extracted**: 1MB binary (MD5: `81cdbb6648a330fa36459397826df653`)
- 🐛 **Error confirmed**: `"ERROR: no avali size!"` (yes, with that typo!)
- ✅ **Solution validated**: Empty body bypasses JSON parser entirely

**Read the full story:**
- [Quick Fix Guide](artifacts/README.md) - Get your device stable in 5 minutes
- [Complete Investigation](artifacts/analysis/FIRMWARE-ANALYSIS.md) - Full technical deep dive
- [Searchable Index](artifacts/SEARCHABLE-INDEX.md) - 200+ search terms for discoverability

**Time saved**: ~12-16 hours of debugging per person!

*Found this via Google? Please open an issue telling us what you searched for - helps others find it!*

---

## Why Use This API?

### For Development
- ✅ **No API keys required** - Start coding immediately
- ✅ **No rate limits** - Test as much as you want
- ✅ **Offline capable** - Work without internet
- ✅ **Consistent data** - Predictable responses for testing
- ✅ **Multiple formats** - OpenWeatherMap AND QWeather compatible

### For ESP8266 Devices
- ✅ **Crash prevention** - Returns empty body for ESP8266HTTPClient
- ✅ **Device stability** - No more endless reboot loops
- ✅ **Drop-in replacement** - Point device at this API and it works
- ✅ **Normal clients unaffected** - Browsers/apps get full mock data

---

## API Endpoints

### OpenWeatherMap v2.5

```bash
GET /data/2.5/weather?q=London&appid=demo
```

Returns mock OpenWeatherMap-formatted weather data. All query parameters accepted, no validation.

### QWeather v7

```bash
GET /v7/weather/now?location=London&key=demo
GET /v7/weather/3d?location=London&key=demo
```

Returns mock QWeather-formatted data. Automatically returns empty body for ESP8266HTTPClient to prevent crashes.

### Monitoring

- `GET /` - Web interface with real-time request logs
- `GET /swagger` - Interactive API documentation
- `GET /api/version` - Version info
- `GET /api/activity` - JSON activity feed

---

## Usage Examples

### In Your App

```javascript
// Development - point to mock API
const API_URL = 'http://localhost:3001';

// Production - point to real API
const API_URL = 'https://api.openweathermap.org';

const response = await fetch(`${API_URL}/data/2.5/weather?q=London&appid=${API_KEY}`);
const weather = await response.json();
```

### With ESP8266 Devices

1. Access device web config (usually `http://[device-ip]/`)
2. Change API host to your server IP (e.g., `192.168.1.100`)
3. Save and reboot
4. Device stays stable! (Shows "no_init" but doesn't crash)

### In Tests

```javascript
import { describe, it, expect } from 'vitest';

describe('Weather integration', () => {
  it('fetches weather data', async () => {
    const response = await fetch('http://localhost:3001/v7/weather/now?location=London');
    const data = await response.json();

    expect(data.code).toBe('200');
    expect(data.now).toHaveProperty('temp');
  });
});
```

---

## Development

```bash
# Run tests
bun test

# Run with coverage
bun run test:coverage

# Watch mode
bun run test:watch
```

### Project Structure

```
mock-weather-api/
├── src/
│   ├── server/         # Elysia API server
│   │   ├── api/        # Route handlers
│   │   └── lib/        # Weather data generators
│   └── client/         # React monitoring UI
├── artifacts/          # ESP8266 investigation (25 files!)
│   ├── firmware/       # Extracted binary + strings
│   ├── analysis/       # Technical deep dives
│   └── docs/           # Complete investigation log
├── scripts/            # Utility scripts
└── .appcontainer/      # Docker setup
```

---

## Tech Stack

- **Runtime**: [Bun](https://bun.sh) 1.3+ (fast JavaScript runtime)
- **Server**: [Elysia](https://elysiajs.com) (fast web framework)
- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Testing**: Vitest (34/34 tests passing, 95%+ coverage)

---

## ESP8266 Investigation Credits

This investigation involved:
- Firmware extraction via serial bootloader
- String analysis of 8,489 embedded strings
- Root cause identification through firmware disassembly
- Multiple test cycles to validate workaround
- Complete documentation for community benefit

**Want the full story?** Start at [artifacts/README.md](artifacts/README.md)

---

## Contributing

Found a bug? Have an ESP8266 device with similar issues? Want to improve the docs?

**Pull requests welcome!** This project follows the Boy Scout Rule - leave it cleaner than you found it.

---

## License

MIT License - See [LICENSE](LICENSE) for details

---

## Acknowledgments

- ESP8266 community for hardware documentation
- QWeather for their API specification
- Everyone who helped test the empty body workaround
- The manufacturer (56dz.com) - maybe one day they'll fix the firmware? 🤞

---

**Star this repo if it saved you hours of debugging! ⭐**
