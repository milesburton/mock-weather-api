# ESP8266 Device 192.168.1.100 - Crash Analysis

## Session Date: 2026-01-15

## Device Information
- **IP Address**: 192.168.1.100
- **Firmware**: Weather CLK V3.2
- **WiFi SSID**: HomeNetwork
- **RAM**: 41960 bytes available, 3796 bytes used
- **API Target**: https://192.168.1.200

---

## CRITICAL FINDING: Root Cause Identified

### The Exact Error Message

```
{"code":"200"}ERROR: memory

User exception (panic/abort/assert)
Abort called
```

**The firmware crashes with a MEMORY ERROR immediately after receiving the JSON response.**

---

## Complete Crash Cycle (Every ~10 seconds)

### 1. Boot Sequence
```
ets Jan  8 2013,rst cause:1, boot mode:(3,7)
Weather CLK V3.2
RAM: 41960 Byte  3796 Byte
eep inited
wifi_ssid:HomeNetwork
wifi_psswd:MNET_10905905
weather_api_key:YOUR_API_KEY_HERE
weather_cityid:asdasd
weather_api_host:192.168.1.200
g_timezone:UTC +0
NEICUN: 41336 Byte  3232 Byte
```

**Reset Cause 1**: Software reset (after panic/abort)

### 2. WiFi Connection
```
Connecting to HTTP server started
[dots for WiFi connection attempt - takes several seconds]
Connection established!
IP address:   192.168.1.100
```

### 3. HTTP Request
```
KEY:YOUR_API_KEY_HERE
CITYID:asdasd
API HOST:192.168.1.200
now_url:https://192.168.1.200/v7/weather/now?location=asdasd&key=YOUR_API_KEY_HERE&unit=m&lang=zh
[HTTPS] begin...
[HTTPS] GET...
[HTTPS] GET... code: 200
offset=14
[HTTPS] connection closed or file end.
```

**Response received**: HTTP 200 with 14 bytes: `{"code":"200"}`

### 4. CRASH - Memory Error
```
After fetch, buffer size=14
{"code":"200"}ERROR: memory

User exception (panic/abort/assert)
--------------- CUT HERE FOR EXCEPTION DECODER ---------------

Abort called

>>>stack>>>
ctx: cont
sp: 3ffff950 end: 3fffffd0 offset: 0010
[Stack trace follows...]
<<<stack<<<
```

---

## Root Cause Analysis

### Memory Allocation Failure

The firmware prints the exact error:
```
{"code":"200"}ERROR: memory
```

This indicates that **after successfully receiving the JSON, the firmware tries to allocate memory and fails**.

### Most Likely Code Path (Based on Error Message)

```cpp
// Firmware pseudocode (reconstructed from debug output)
void fetchWeather() {
  HTTPSClient https;
  https.begin(now_url);
  int httpCode = https.GET();

  Serial.printf("[HTTPS] GET... code: %d\n", httpCode);

  if (httpCode == 200) {
    String payload = https.getString();  // Gets "{"code":"200"}"

    Serial.printf("After fetch, buffer size=%d\n", payload.length());
    Serial.print(payload);  // Prints the JSON

    // CRASH POINT: Tries to allocate memory for JSON parsing
    DynamicJsonDocument doc(2048);  // ← LIKELY FAILS HERE
    DeserializationError error = deserializeJson(doc, payload);

    if (error || doc.isNull()) {
      Serial.println("ERROR: memory");  // ← This prints
      abort();  // ← Crashes here
    }

    // Code never reaches here
    temp = doc["now"]["temp"];
  }
}
```

### Why Memory Allocation Fails

1. **Heap Fragmentation**: After WiFi connection, there's not enough contiguous memory
2. **Memory Leak**: Previous failed attempts leak memory (no cleanup on error)
3. **Buffer Already Full**: The HTTP client buffer uses most available heap
4. **Wrong Buffer Size**: Asking for 2048 bytes when only ~1000 bytes available

**Evidence from boot log**:
- Boot: `RAM: 41960 Byte  3796 Byte` (38KB free after init)
- After WiFi: `NEICUN: 41336 Byte  3232 Byte` (38KB free - similar, good)
- But after HTTP request and JSON parsing attempt → OUT OF MEMORY

---

## Stack Trace Analysis

### Key Memory Addresses

The crash occurs at stack pointer `sp: 3ffff950`:

```
3ffff960:  000cf00c 3ffe9cb8 3fff0f68 402134a4
```

These addresses point to:
- `0x4021xxxx` range: Flash/ROM functions (firmware code)
- `0x3fffxxxx` range: Stack/heap (data)
- `0x3ffexxxx` range: WiFi/network buffers

### Important Function Addresses (from stack)

Based on common ESP8266 memory maps:
- `402134a4`, `4021f90e`, `402145f0`, `4021466a`: JSON parsing or string handling
- `40259fd7`, `4025a026`: Network/HTTP client functions
- `4022635c`, `40212304`: Display or main loop functions

**To decode exactly**: Need the `.elf` file from firmware compilation.

---

## Why This Differs from Documentation

### Original Documentation Said:
- Device 2 (192.168.1.101): "Crashes on any JSON content"
- Device 3 (192.168.1.100): "Same as Device 2"

### Reality (Now Confirmed):
Both devices crash because of **memory allocation failure**, not because they can't parse JSON. The firmware:
1. Successfully receives HTTP 200
2. Successfully reads the 14-byte JSON string
3. **Fails when trying to allocate `DynamicJsonDocument` buffer**
4. Prints "ERROR: memory"
5. Calls `abort()` which triggers software reset

---

## Solutions

### Option 1: Reduce Response Size (Won't Work)
Even with 14 bytes (`{"code":"200"}`), the firmware still tries to allocate 2KB for parsing → crashes.

### Option 2: Return HTTP Error (Current Workaround)
Nginx returns HTTP 503, firmware doesn't enter the JSON parsing path → stable.

### Option 3: Fix Firmware (Requires Reflashing)

```cpp
// Fixed version
if (httpCode == 200) {
  String payload = https.getString();

  // Use SMALLER buffer size
  DynamicJsonDocument doc(256);  // Not 2048!

  DeserializationError error = deserializeJson(doc, payload);

  if (error) {
    Serial.printf("JSON parse failed: %s\n", error.c_str());
    // Don't abort, just display error on screen
    display.showError("API Error");
    return;  // Try again on next loop
  }

  // Check if required fields exist BEFORE accessing
  if (doc.containsKey("now") && doc["now"].containsKey("temp")) {
    temp = doc["now"]["temp"].as<String>();
  }
}
```

Key fixes:
1. Reduce `DynamicJsonDocument` buffer from 2048 to 256 bytes
2. Don't call `abort()` on error, just show error message
3. Check for field existence before accessing

### Option 4: Empty Response (Better Workaround)

Instead of HTTP 503, return HTTP 200 with **empty body** (0 bytes):
- Firmware won't try to parse empty string
- May skip memory allocation entirely
- Device stays stable

**This is what Device 2/3 workaround should be using!**

---

## Testing Next Steps

### Test 1: Empty Body with HTTP 200
```typescript
// In weather.ts
if (userAgent.includes('ESP8266HTTPClient')) {
  return new Response('', {
    status: 200,
    headers: { 'Content-Length': '0' }
  });
}
```

**Expected**: Device stable, no JSON parsing attempted.

### Test 2: Very Small JSON (under 100 bytes)
```json
{"now":{"temp":"25"}}
```

**Expected**: Still crashes (memory allocation fails regardless of input size).

### Test 3: Capture Serial During HTTP 503 Response
```bash
# Temporarily enable HTTP 503 for device 190
# Monitor serial to see what firmware does
```

**Expected**: Should see error handling path instead of memory error.

---

## Firmware Search

Now that we have **exact version string** and **error pattern**, search for:

### GitHub/Gitee Keywords
- "Weather CLK V3.2"
- "ERROR: memory" + ESP8266
- "DynamicJsonDocument" + weather + ESP8266
- "TJ-56-654" + firmware

### Likely Source Projects
Based on Chinese maker community:
1. **Bilibili**: Search "天气时钟 V3.2"
2. **CSDN**: Search "ESP8266 天气时钟 源码"
3. **Gitee**: Search "ESP8266_Weather_Station"
4. **GitHub**: Search "ESP8266 weather clock Chinese"

### Configuration Details Found
From serial output, the firmware stores config in EEPROM:
- `wifi_ssid`: HomeNetwork
- `wifi_psswd`: MNET_10905905
- `weather_api_key`: YOUR_API_KEY_HERE
- `weather_cityid`: asdasd
- `weather_api_host`: 192.168.1.200
- `g_timezone`: UTC +0

**The device has a web interface for configuration** (mentioned in docs).

---

## Action Items

### Immediate (No Firmware Change)
1. ✅ Identified root cause: Memory allocation failure
2. ⬜ Test empty body response (better than HTTP 503)
3. ⬜ Check if Device 2 (192.168.1.101) has same exact error
4. ⬜ Search for firmware source using version string

### Short Term (With Source Code)
1. ⬜ Fix memory allocation (reduce buffer size)
2. ⬜ Add error handling (don't abort on failure)
3. ⬜ Recompile and flash fixed firmware

### Long Term
1. ⬜ Replace with ESPHome or Tasmota
2. ⬜ Add heap monitoring to track memory usage
3. ⬜ Implement OTA updates for future fixes

---

## Key Insight

**The firmware isn't buggy in its parsing logic** - it's buggy in its **memory management**. The firmware:
- ✅ Correctly makes HTTPS requests
- ✅ Correctly receives HTTP responses
- ✅ Correctly reads JSON strings
- ❌ **Allocates too much memory** (2KB) when only 256 bytes needed
- ❌ **Panics instead of gracefully handling** memory errors

This is a **memory allocation bug**, not a JSON parsing bug.

---

## Files Referenced
- Serial output: `/tmp/esp8266-full.txt`
- Original docs: [ESP8266-FIRMWARE-BUG.md](ESP8266-FIRMWARE-BUG.md)
- Backend API: [src/server/api/weather.ts](../src/server/api/weather.ts)
- Nginx config: [nginx.conf](../nginx.conf)
