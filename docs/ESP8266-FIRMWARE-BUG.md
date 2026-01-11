# ESP8266 Weather Display Firmware Bug

## Device Information
- **Model**: 56dz.com (伍陆电子) Chinese Weather Clock
- **IP Address**: 192.168.1.130
- **Firmware**: Likely based on "ESP8266 Mini TV / Desktop Weather Clock" projects
- **Hardware**: ESP8266-based weather display
- **Probable Source**: Variation of S-S-X Weather Clock or Luo Xiaobin (罗小彬) firmware from Bilibili Maker community

## Bug Description

The ESP8266 weather display firmware has a critical bug where it **crashes and reboots when receiving any HTTP 200 response** from the QWeather API endpoints, regardless of the JSON content.

## Investigation Timeline

### What We Tested

1. ✅ **SSL Certificate** - NOT the problem
   - Device successfully makes HTTPS requests
   - Self-signed certificate is accepted

2. ✅ **JSON Structure** - NOT the problem
   - Tested with full QWeather API response
   - Tested with minimal response
   - Tested with empty JSON `{}`
   - All cause crashes when returned with HTTP 200

3. ✅ **Response Size** - NOT the problem
   - Tested responses from 2 bytes (`{}`) to 1700 bytes
   - All cause crashes with HTTP 200

4. ✅ **Timestamp Format** - NOT the problem
   - Fixed timezone format from `Z` to `+08:00`
   - Added proper sources to refer array
   - Still crashes with HTTP 200

5. ✅ **Gzip Compression** - NOT the problem
   - Enabled gzip compression in nginx
   - Device sends accept-encoding headers correctly
   - Still crashes with HTTP 200

### Root Cause

**The firmware crashes when processing ANY HTTP 200 success response, but handles HTTP 503 errors gracefully.**

### Evidence

```
# HTTP 503 Response - Device is STABLE
192.168.1.130 - - [11/Jan/2026:19:43:00] "GET /v7/weather/3d" 503 56
Device stays running, web interface accessible

# HTTP 200 Response (even empty JSON) - Device CRASHES
192.168.1.130 - - [11/Jan/2026:19:41:32] "GET /v7/weather/3d" 200 2
Device reboots every ~8-10 seconds, web interface inaccessible

# HTTP 200 Response (full QWeather format) - Device CRASHES
192.168.1.130 - - [11/Jan/2026:19:36:11] "GET /v7/weather/3d" 200 1687
Device reboots every ~8-10 seconds

# HTTP 200 Response (QWeather error in JSON) - Device CRASHES
192.168.1.130 - - [11/Jan/2026:19:42:41] "GET /v7/weather/3d" 200 36 '{"code":"400","error":"Bad Request"}'
Device still crashes - firmware doesn't check JSON error codes
```

### Behavior Pattern

1. Device boots up
2. Connects to WiFi
3. Makes HTTPS request to `/v7/weather/now` or `/v7/weather/3d`
4. Receives HTTP 200 response
5. Attempts to process the response
6. **CRASHES** (watchdog timer triggers)
7. Reboots (back to step 1)
8. Repeats every 8-10 seconds

When receiving HTTP 503 errors:
1. Device boots up
2. Connects to WiFi
3. Makes HTTPS request
4. Receives HTTP 503 error
5. Handles error gracefully
6. **Stays running** (web interface accessible)
7. Waits before retrying

## Current Workaround

The nginx configuration returns HTTP 503 errors specifically for the ESP8266's IP address (192.168.1.130):

```nginx
map $remote_addr $is_esp8266 {
    default 0;
    192.168.1.130 1;
}

location /v7/weather/now {
    if ($is_esp8266) {
        return 503 '{"code":"503","error":"Service temporarily unavailable"}';
    }
    # Proxy to backend for other clients
    proxy_pass http://mockweatherapi:3001;
}

location /v7/weather/3d {
    if ($is_esp8266) {
        return 503 '{"code":"503","error":"Service temporarily unavailable"}';
    }
    proxy_pass http://mockweatherapi:3001;
}
```

This keeps the device stable but displays "service unavailable" on the screen.

## Likely Root Cause (Based on Similar Projects)

Based on analysis of similar ESP8266 weather clock projects from the Chinese maker community, the crash likely occurs in the JSON parsing code:

```cpp
// Typical parsing pattern in these projects (CRASH POINT):
void parseNowWeather(String payload) {
  DynamicJsonDocument doc(2048);
  deserializeJson(doc, payload);

  // NULL pointer dereference if fields are missing or parsing fails
  weather_now_temp = doc["now"]["temp"].as<String>();
  weather_now_text = doc["now"]["text"].as<String>();
  weather_now_icon = doc["now"]["icon"].as<String>();

  // Subsequent operations (display update, icon loading) can also crash
}
```

### Potential Failure Points:

1. **NULL Pointer Dereference**: Code accesses JSON fields without null checks. If `doc["now"]` returns null, calling `.as<String>()` crashes.

2. **Heap Exhaustion**: The `DynamicJsonDocument` or `String` operations may fail memory allocation on the ESP8266's limited RAM (~80KB total, much less available).

3. **Icon File Lookup**: After parsing, code may try to load a `.bmp` icon file from SPIFFS using the icon code (e.g., "101"). If the file doesn't exist or SPIFFS is corrupted, it crashes.

4. **Display Buffer Overflow**: Rendering the weather data to the TFT display may overflow buffers if strings are longer than expected.

## Source Code References

The firmware is likely based on one of these open-source projects:

- **Gitee**: Search for "S-S-X/ESP8266_Weather_Station"
- **GitHub**: Search for "LuoXiaobin/ESP8266_MiniTV"
- **Key Files**: Usually `Weather.ino` or `Network.cpp`

These projects typically use:
- **ArduinoJson** library for JSON parsing
- **TFT_eSPI** or similar for display
- **ESP8266HTTPClient** for API requests
- **SPIFFS** for storing weather icon bitmap files

## Possible Solutions

### 1. Serial Debugging (Most Definitive)
Connect ESP8266 via USB to see actual crash message:
```bash
# Open Arduino Serial Monitor at 115200 baud
# Look for:
# - "Soft WDT reset" = code timeout/infinite loop
# - "Exception (28)" = NULL pointer dereference
# - "Exception (9)" = memory access violation
```

### 2. Flash Fixed Firmware
If you can access the source code from the repositories above:
- Add null checks before accessing JSON fields
- Increase `DynamicJsonDocument` buffer size
- Add error handling for icon file loading
- Add heap monitoring and fail-safe recovery

### 3. Flash Alternative Firmware
Replace with:
- **Tasmota** with Berry scripting for weather display
- **ESPHome** with custom components
- **LVGL-based** custom firmware

### 4. Contact Manufacturer
Contact 56dz.com (伍陆电子) with findings and request firmware update.

### 5. Keep HTTP 503 Workaround (Current Solution)
Device stays stable but displays "service unavailable". This is the only working solution without firmware access.

## Technical Details

### Request Pattern
The device alternates between two endpoints:
- `/v7/weather/now?location=2643743&key=asdasdsa&unit=m&lang=zh`
- `/v7/weather/3d?location=2643743&key=asdasdsa&unit=m&lang=zh`

### Expected Response Format
QWeather API v7 format with:
- Timezone offset format: `+08:00` (not `Z`)
- All numeric values as strings
- Chinese text in UTF-8 encoding
- Gzip compressed (optional)

### Crash Symptoms
- Requests every 8-10 seconds (watchdog timer interval)
- Web interface becomes inaccessible
- Serial output would show: exception/panic/reset messages

## Related Files
- [nginx.conf](../nginx.conf) - Contains ESP8266 workaround
- [setup-nginx-ssl.sh](../setup-nginx-ssl.sh) - SSL proxy setup script
- [src/server/lib/weather.ts](../src/server/lib/weather.ts) - QWeather response generation

## Date Discovered
2026-01-11

## Investigated By
Debugging session with Claude Sonnet 4.5
