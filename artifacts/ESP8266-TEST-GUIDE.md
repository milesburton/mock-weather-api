# ESP8266 Minimal JSON Testing Guide

## Goal
Find the minimal valid JSON response that the ESP8266 can parse without crashing.

## Background
The firmware tries to allocate `DynamicJsonDocument(2048)` but fails due to memory fragmentation after WiFi/TLS init. We're testing if smaller, more complete JSON structures can be parsed successfully.

## Test Responses

The API now supports a `?test=N` parameter for ESP8266HTTPClient user-agent:

| Test | Size | JSON Response | Fields |
|------|------|---------------|--------|
| 0 | 0 bytes | (empty) | **✅ STABLE** - Shows "no_init" |
| 1 | 14 bytes | `{"code":"200"}` | code only |
| 2 | 23 bytes | `{"code":"200","now":{}}` | code + empty now |
| 3 | 34 bytes | `{"code":"200","now":{"temp":"25"}}` | code + temp |
| 4 | 47 bytes | `{"code":"200","now":{"temp":"25","text":"晴"}}` | code + temp + text |
| 5 | 60 bytes | `{"code":"200","now":{"temp":"25","text":"晴","icon":"100"}}` | + icon |
| 6 | 76 bytes | `{"code":"200","now":{"temp":"25","text":"晴","icon":"100","humidity":"60"}}` | + humidity |
| 7 | 111 bytes | Full minimal | temp, text, icon, humidity, windDir, windScale |

## Testing Instructions

### Setup
1. Point ESP8266 to your mock API server
2. Device should show "no_init" (stable with test=0)

### Test Procedure

**Test 1: Ultra Minimal (14 bytes)**
```
http://YOUR_API/v7/weather/now?location=xxx&test=1
```
Expected: Either crash OR "ERROR: memory" but stay stable
Watch for: Any different behavior than test=0

**Test 2: With empty now object (23 bytes)**
```
http://YOUR_API/v7/weather/now?location=xxx&test=2
```
Expected: Firmware might accept structure but show error for missing fields

**Test 3: With temperature (34 bytes)**
```
http://YOUR_API/v7/weather/now?location=xxx&test=3
```
Expected: Might parse and show temp, or crash

**Test 4: With temp + text (47 bytes)**
```
http://YOUR_API/v7/weather/now?location=xxx&test=4
```
Expected: Minimum fields for display?

**Test 5-7: Incrementally more complete**
Continue adding fields to find the sweet spot between:
- Complete enough to display
- Small enough to parse without crashing

## How to Configure Device

### Via Web Interface
1. Access device at `http://DEVICE_IP/`
2. Go to weather configuration
3. Set API host to your server IP
4. Set location/key (any values work)
5. Add `?test=1` to the URL by modifying the firmware config
   - OR configure your API to always return test mode for this device

### Alternative: Modify API Based on Device IP

You can also modify the API to return different test modes based on the device IP:

```typescript
// In weather.ts
const deviceIP = request.headers.get('x-forwarded-for') || 'unknown';

if (deviceIP === '192.168.1.XXX') {
  const testMode = '3'; // Force test 3 for this device
  // ... rest of switch logic
}
```

## What to Watch For

### ⚠️ Serial Monitor Warning

**Do NOT listen to the serial port for more than 30 seconds.** The connection may not close properly. Always use timeout-based captures:

```bash
# Safe serial capture (max 30 seconds)
stty -F /dev/ttyUSB0 115200 raw -echo && timeout 30 cat /dev/ttyUSB0 > /tmp/esp8266-output.txt 2>&1 || true
cat /tmp/esp8266-output.txt
```

### Serial Monitor (if connected)
Look for these messages:
- `After fetch, buffer size=XX` - Shows it received the response
- `(JSON printed)` - Shows the actual JSON
- `ERROR: memory` - Allocation or parsing failed
- `ERROR: file too small` - Size check failed
- `no avali size!` - Zero byte case
- `weatherNow Failed...` - Generic failure

### Device Display
- `no_init` - No data parsed (stable)
- Temperature display - SUCCESS! 🎉
- Blank/frozen - Likely crashed
- Continuous rebooting - Definitely crashed

### Web Interface
- ✅ Accessible - Device is stable
- ❌ Timeout - Device crashed and rebooting

## Success Criteria

We're looking for:
1. Device stays stable (no crashes/reboots)
2. Device parses the JSON successfully
3. Device displays temperature or shows meaningful error
4. Web interface remains accessible

## Recording Results

Please record:
- Test number tried
- Device behavior (crash, stable, display)
- Serial output (if available)
- Web interface status

This will help us determine the absolute minimum viable JSON structure!

## Hypothesis

Based on firmware analysis:
- **Test 1-2**: Likely fail with "ERROR: memory" (allocation succeeds but doc.isNull())
- **Test 3-4**: Might work if firmware only needs code + temp + text
- **Test 5-7**: More likely to work but larger = more risk
- **Optimal**: Probably test 4-5 (47-60 bytes)

## Next Steps

Once we find the minimal working JSON:
1. Update API to return that by default for ESP8266
2. Document the solution
3. Test with 3-day forecast endpoint too
4. Celebrate! 🎉

---

**Note**: Current safe fallback is test=0 (empty response). Device won't crash but won't display weather either.
