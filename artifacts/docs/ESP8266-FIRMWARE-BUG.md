# ESP8266 Weather Display Firmware Bugs

This document describes firmware bugs found in multiple ESP8266-based weather display devices when connecting to this mock QWeather API.

## 🎉 UPDATE: FIRMWARE SUCCESSFULLY EXTRACTED (2026-01-15)

**Complete 1MB firmware binary extracted and analyzed!**

- **Method**: Brute force chunked reading (16 x 64KB chunks with retry logic)
- **File**: `esp8266-firmware-backup.bin` (MD5: `81cdbb6648a330fa36459397826df653`)
- **Analysis**: [FIRMWARE-ANALYSIS.md](FIRMWARE-ANALYSIS.md) - All error strings found!
- **Mission complete**: [MISSION-ACCOMPLISHED.md](MISSION-ACCOMPLISHED.md)

All behavioral observations **confirmed 100%** by firmware string analysis!

---

## Device 1: 56dz.com Weather Clock

### Device Information
- **Model**: 56dz.com (伍陆电子) Chinese Weather Clock
- **IP Address**: 192.168.1.102
- **Firmware**: Likely based on "ESP8266 Mini TV / Desktop Weather Clock" projects
- **Hardware**: ESP8266-based weather display
- **Probable Source**: Variation of S-S-X Weather Clock or Luo Xiaobin (罗小彬) firmware from Bilibili Maker community

### Bug Description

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

6. ✅ **HTTP Transfer Encoding / Content-Length** - NOT the problem
   - Captured ESP8266 request headers showing it prefers `identity` encoding and `connection: close`
   - Modified backend to return explicit `Content-Length` and `Connection: close` headers
   - Disabled nginx buffering to prevent chunked transfer encoding
   - Still crashes with HTTP 200 regardless of transfer encoding method
   - **Conclusion**: The crash occurs AFTER successful HTTP reception, during JSON parsing or display rendering

### Root Cause

**The firmware crashes when processing ANY HTTP 200 success response, but handles HTTP 503 errors gracefully.**

### Evidence

```
# HTTP 503 Response - Device is STABLE
192.168.1.102 - - [11/Jan/2026:19:43:00] "GET /v7/weather/3d" 503 56
Device stays running, web interface accessible

# HTTP 200 Response (even empty JSON) - Device CRASHES
192.168.1.102 - - [11/Jan/2026:19:41:32] "GET /v7/weather/3d" 200 2
Device reboots every ~8-10 seconds, web interface inaccessible

# HTTP 200 Response (full QWeather format) - Device CRASHES
192.168.1.102 - - [11/Jan/2026:19:36:11] "GET /v7/weather/3d" 200 1687
Device reboots every ~8-10 seconds

# HTTP 200 Response (QWeather error in JSON) - Device CRASHES
192.168.1.102 - - [11/Jan/2026:19:42:41] "GET /v7/weather/3d" 200 36 '{"code":"400","error":"Bad Request"}'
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

**Strategy**: Force non-200 HTTP status to bypass the buggy success-path code in firmware.

The nginx configuration returns HTTP 503 errors specifically for the ESP8266's IP address (192.168.1.102):

```nginx
map $remote_addr $is_esp8266 {
    default 0;
    192.168.1.102 1;
}

location /v7/weather/now {
    if ($is_esp8266 = 1) {
        return 503 '{"code":"503","error":"Service temporarily unavailable"}';
    }
    # Proxy to backend for other clients
    proxy_pass http://mockweatherapi:3001;
}

location /v7/weather/3d {
    if ($is_esp8266 = 1) {
        return 503 '{"code":"503","error":"Service temporarily unavailable"}';
    }
    proxy_pass http://mockweatherapi:3001;
}
```

**Why this works**: The firmware has separate code paths for success vs error responses:
- **HTTP 200 path**: Executes buggy code (JSON parse → icon load → display render → crash)
- **Non-200 path**: Displays error message, no parsing/rendering → stable

**Result**: Device stays stable, web interface accessible at http://192.168.1.102/, displays "service unavailable" on screen.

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

### Most Likely Failure Modes (Ordered by Probability):

1. **Blocking Loop / Watchdog Timeout** (MOST LIKELY)
   - Code waits for JSON fields, icon download, or SPIFFS file without calling `yield()`
   - Watchdog timer (~8-10 seconds) triggers → reboot
   - **Evidence**: Consistent 8-10 second reboot interval matches ESP8266 WDT

2. **Icon Asset Lookup Crash**
   - Code uses `icon` value to load `.bmp` file from SPIFFS
   - File doesn't exist or SPIFFS corrupted → NULL pointer
   - Attempts to draw display with invalid buffer → crash

3. **ArduinoJson Error Not Checked**
   - `deserializeJson()` fails but firmware doesn't check return code
   - Code proceeds to dereference NULL fields → crash
   - **Common pattern**: `doc["now"]["temp"].as<String>()` without null checks

4. **UTF-8 Handling Bug** (LESS LIKELY)
   - Firmware uses `char*` operations on multibyte UTF-8 strings (Chinese text)
   - Buffer overflow or string termination issues → crash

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

## Recommended Next Steps (No Serial/Firmware Required)

If investigating further, test these in order to isolate the failure subsystem:

### Test 1: Empty Body with HTTP 200
```nginx
return 200 '';
# Headers: Content-Length: 0
```
**Expected**: If device still reboots → Bug is NOT in JSON parsing, it's in post-success work (display refresh, icon fetch, etc.)

### Test 2: Valid JSON with Safe Icon Code
```json
{"code":"200","now":{"temp":"25","icon":"100","text":"Sunny"}}
```
**Expected**: If stable → Bug is in UTF-8 handling or specific icon codes. If crashes → Bug is in JSON parsing/rendering.

### Test 3: Malformed JSON with HTTP 200
```nginx
return 200 '{';
# Headers: Content-Length: 1
```
**Expected**: If reboots → Firmware doesn't check `deserializeJson()` error codes before dereferencing fields.

These three tests pinpoint whether the crash is:
- **Display/Icon subsystem** (Test 1 fails)
- **UTF-8 or specific data values** (Test 2 works, others fail)
- **JSON error handling** (Test 3 fails)
- **Blocking loop/Watchdog** (All fail with ~8-10s reboot interval)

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

### Date Discovered
2026-01-11

---

## Device 2: ESP8266 Weather Clock (Different Firmware)

### Device Information
- **Model**: Unknown Chinese Weather Clock
- **IP Address**: 192.168.1.101
- **Hardware**: ESP8266-based weather display
- **User-Agent**: `ESP8266HTTPClient`

### Bug Description

This device has a **different bug** than Device 1. It crashes when receiving **any JSON content** in the response body, but remains stable with an empty HTTP 200 response.

### What We Tested

| Test | Response | Size | Result |
|------|----------|------|--------|
| Empty body | `Content-Length: 0` | 0 bytes | ✅ STABLE |
| Empty JSON | `{}` | 2 bytes | ❌ CRASH |
| Just code | `{"code":"200"}` | 14 bytes | ❌ CRASH |
| code + now.temp | `{"code":"200","now":{"temp":"25"}}` | 34 bytes | ❌ CRASH |
| 4 fields | temp, icon, text, humidity | 78 bytes | ❌ CRASH |
| Complete ASCII | All fields with ASCII text | 408 bytes | ❌ CRASH |
| Complete Chinese | All fields with Chinese text | 413 bytes | ❌ CRASH |
| Malformed JSON | `{` | 1 byte | ❌ CRASH |
| QWeather error | `{"code":"401","error":"..."}` | 40 bytes | ❌ CRASH |

### Root Cause

Unlike Device 1 (which crashes on any HTTP 200), this device:
- ✅ Handles HTTP 200 responses correctly
- ❌ Crashes when **any JSON content** is present (even 2-byte `{}`)
- ✅ Stable with empty body (0 bytes)

The firmware likely does:
```cpp
if (httpCode == 200 && payload.length() > 0) {
    deserializeJson(doc, payload);  // May succeed or fail
    temp = doc["now"]["temp"];      // CRASH: no null check, dereferences NULL
}
```

### Behavior Pattern

**Crashing (any JSON content):**
- Requests only `/v7/weather/now` every ~8-10 seconds
- Does not proceed to `/v7/weather/3d`
- Web interface inaccessible

**Stable (empty body):**
- Alternates between `/v7/weather/now` and `/v7/weather/3d`
- Requests every ~10 seconds
- Web interface accessible at http://192.168.1.101/

### Current Workaround

Backend returns empty body for ESP8266 clients:

```typescript
// src/server/api/weather.ts
if (userAgent.includes('ESP8266HTTPClient')) {
  return new Response('', {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': '0'
    }
  });
}
```

**Result**: Device stays stable but displays no weather data. This is the only working solution without firmware modifications.

### Key Difference from Device 1

| Aspect | Device 1 (192.168.1.102) | Device 2 (192.168.1.101) |
|--------|--------------------------|--------------------------|
| Crash trigger | Any HTTP 200 response | Any JSON content |
| Stable with | HTTP 503 error | Empty body (0 bytes) |
| Can display data | No | No |
| Workaround location | nginx (returns 503) | Backend (returns empty) |

### Date Discovered
2026-01-12

---

## Device 3: TJ-56-654 Weather Clock Kit

### Device Information
- **Model**: TJ-56-654 Weather Clock Kit (variant)
- **IP Address**: 192.168.1.100
- **Hardware**: ESP8266-based weather display
- **User-Agent**: `ESP8266HTTPClient`

### Bug Description

Device 3 exhibits the **same bug as Device 2** - crashes on any JSON content but stable with empty body.

### Test Results

| Test | Result |
|------|--------|
| Full QWeather response | ❌ CRASH |
| Empty body (0 bytes) | ✅ STABLE |
| `{"code":"200"}` (14 bytes) | ❌ CRASH |

### Workaround

Same as Device 2 - backend returns empty body for ESP8266 clients.

### Date Discovered
2026-01-12

---

## Summary

All three devices are variants of the **TJ-56-654 Weather Clock Kit** and have firmware bugs that prevent them from displaying weather data from this mock API:

| Device | IP | Crash Trigger | Workaround | Can Display Data |
|--------|-----|---------------|------------|------------------|
| Device 1 | 192.168.1.102 | Any HTTP 200 | nginx returns 503 | No |
| Device 2 | 192.168.1.101 | Any JSON content | Backend returns empty | No |
| Device 3 | 192.168.1.100 | Any JSON content | Backend returns empty | No |

### Bug Categories

1. **Device 1**: Crashes on HTTP 200 success path (likely icon/display rendering bug or different firmware version)
2. **Devices 2 & 3**: Crash on any JSON parsing attempt (likely NULL pointer dereference in ArduinoJson handling)

### Next Steps

Without serial debugging or firmware source code, these issues cannot be fixed. Options:
1. **Wait for debugger** to capture crash logs via serial console
2. **Reflash with working firmware** once alternative firmware is identified
3. **Contact manufacturer** (TJ-56-654 / 56dz.com) for firmware update

The current workarounds keep all devices stable but non-functional for weather display.

---

## Serial Debugging Setup

To capture actual crash logs and stack traces from ESP8266 devices, you need to connect via the serial console at 115200 baud.

### Prerequisites

**Hardware:**
- USB-to-Serial adapter (CH340, CP2102, or FTDI)
- 3 wires to connect to ESP8266 TX/RX/GND pins

**Software:**
- Windows 10/11 with WSL2
- VS Code with Dev Containers extension

### Setup: Accessing Serial Ports in WSL2 Dev Containers

WSL2 does not natively support USB/serial device passthrough. Use `usbipd-win` to share Windows USB devices with WSL.

#### Step 1: Install usbipd-win on Windows

Open PowerShell as Administrator:

```powershell
winget install --interactive --exact dorssel.usbipd-win
```

#### Step 2: Connect and Share the USB Serial Adapter

1. **Plug in your USB-to-serial adapter** to a Windows USB port
2. **Check Device Manager** to confirm the COM port (e.g., COM6)
3. **List USB devices in PowerShell:**

```powershell
usbipd list
```

Look for your serial adapter (e.g., "USB-SERIAL CH340" or "Silicon Labs CP210x"):

```
BUSID  VID:PID    DEVICE                                            STATE
1-4    1a86:7523  USB-SERIAL CH340 (COM6)                          Not shared
```

4. **Bind and attach the device to WSL:**

```powershell
# Bind the device (one-time setup, replace 1-4 with your BUSID)
usbipd bind --busid 1-4

# Attach to WSL (do this each time after Windows reboot)
usbipd attach --wsl --busid 1-4
```

#### Step 3: Load USB Serial Drivers in WSL

After attaching the device, you need to load the kernel modules in WSL:

**From Windows PowerShell/CMD:**
```powershell
wsl sudo modprobe ftdi_sio
wsl sudo modprobe usbserial
```

**Or from a WSL terminal (outside container):**
```bash
sudo modprobe ftdi_sio
sudo modprobe usbserial
```

This loads the FTDI/USB serial drivers so WSL creates `/dev/ttyUSB0`.

#### Step 4: Verify Device in Container

In your dev container terminal:

```bash
ls -la /dev/ttyUSB*
```

You should see `/dev/ttyUSB0` (or `/dev/ttyUSB1`, etc.)

If permissions are wrong, fix them:
```bash
chmod 666 /dev/ttyUSB0
```

#### Step 5: Connect to Serial Console

Install `screen` in your dev container:

```bash
apt-get update && apt-get install -y screen
```

Connect to the ESP8266 at 115200 baud:

```bash
screen /dev/ttyUSB0 115200
```

**To exit screen:** Press `Ctrl+A` then `K`, then `Y` to confirm.

#### Step 6: Trigger a Crash and Capture Logs

1. Enable HTTP 200 responses for the device (remove workarounds)
2. Watch the serial output as the device boots and crashes
3. Look for key crash indicators:

```
Soft WDT reset           → Code timeout/infinite loop (watchdog triggered)
Exception (28)           → NULL pointer dereference
Exception (9)            → Memory access violation
Stack dump:              → Crash location and call stack
```

### Troubleshooting

**Device not showing in WSL:**
- Run `usbipd list` in Windows to confirm device is attached
- Try `usbipd detach --busid X-X` then `usbipd attach --wsl --busid X-X` again

**Device attached but /dev/ttyUSB0 missing:**
- The kernel drivers need to be loaded in WSL (not the container)
- Run from Windows: `wsl sudo modprobe ftdi_sio && wsl sudo modprobe usbserial`
- Verify with: `wsl ls -la /dev/ttyUSB*`
- The container will automatically see the device through the `/dev` volume mount

**Permission denied on /dev/ttyUSB0:**
- Run: `chmod 666 /dev/ttyUSB0`
- Or run as root: `sudo screen /dev/ttyUSB0 115200`
- Or add user to dialout group: `usermod -a -G dialout $USER`

**Device appears as ttyS6 instead of ttyUSB0:**
- Windows COM ports may map to `/dev/ttySX` in some WSL configurations
- Use `dmesg | grep tty` to find the correct device

### Alternative: Windows Serial Monitors

If `usbipd-win` doesn't work, capture logs using Windows tools:

1. **PuTTY**: Connection type = Serial, Speed = 115200, Serial line = COM6
2. **Arduino IDE**: Tools → Serial Monitor → 115200 baud
3. **TeraTerm**: Setup → Serial Port → COM6, 115200-8-N-1

Copy/paste the crash logs for analysis.

---

## Investigated By
Debugging sessions with Claude Code (2026-01-11 to 2026-01-15)
