# Experimental: Minimal JSON Testing for ESP8266

**Date**: 2026-01-15
**Status**: 🧪 EXPERIMENTAL - Ready for testing
**Goal**: Find minimum viable JSON structure that ESP8266 can parse without crashing

---

## Background

### The Problem

After extensive firmware analysis and testing, we discovered:

1. **Firmware allocates `DynamicJsonDocument(2048)`** for JSON parsing
2. **After WiFi/TLS initialization**, heap is fragmented with ~38KB free but not contiguous
3. **ANY JSON content** (even 2 bytes `{}`) causes device to crash with "ERROR: memory"
4. **Only 0-byte response** is stable, but device shows "no_init" (no weather display)

### Previous Test Results

| Response | Size | Result |
|----------|------|--------|
| (empty) | 0 bytes | ✅ **STABLE** - Shows "no_init" |
| `{}` | 2 bytes | ❌ CRASH - "ERROR: file too small" |
| `{"code":"200"}` | 14 bytes | ❌ CRASH - "ERROR: memory" |
| Full QWeather response | 428 bytes | ❌ CRASH - "ERROR: memory" |

---

## New Hypothesis

### What If It's About Structure, Not Size?

The crash might not be about the **allocation size** or **JSON size**, but about **JSON structure completeness**:

```cpp
// Firmware pseudocode
DynamicJsonDocument doc(2048);  // Allocation
deserializeJson(doc, payload);   // Parsing

// HYPOTHESIS: This is where it actually fails
if (error || doc.isNull() || !doc["now"]["temp"]) {
  Serial.println("ERROR: memory");  // Misleading error message!
  abort();  // Crash here
}
```

**Theory**: The firmware expects specific JSON fields. If they're missing:
- `doc.isNull()` returns true
- Validation fails for required fields
- Device aborts with "ERROR: memory" (misleading message)

---

## Test Modes

The API now supports a `?test=N` parameter for ESP8266HTTPClient user-agent:

### Test 0: Empty Response (Baseline - Known Stable)
```
Size: 0 bytes
Response: (empty body)
Status: ✅ STABLE - Device shows "no_init"
```

### Test 1: Minimal - Code Only
```json
{"code":"200"}
```
- **Size**: 14 bytes
- **Previous Result**: ❌ CRASH - "ERROR: memory"
- **Expected**: Still crash (missing `now` object)

### Test 2: Code + Empty Now Object
```json
{"code":"200","now":{}}
```
- **Size**: 23 bytes
- **Expected**: Might crash OR show error for missing temp/text
- **Purpose**: Test if empty `now` object is acceptable

### Test 3: Code + Temperature
```json
{"code":"200","now":{"temp":"25"}}
```
- **Size**: 34 bytes
- **Expected**: Might parse but show error for missing text
- **Purpose**: Test if temp alone is sufficient

### Test 4: Code + Temp + Text ⭐ (Best Bet)
```json
{"code":"200","now":{"temp":"25","text":"晴"}}
```
- **Size**: 47 bytes
- **Expected**: 🎯 **Most likely to work!**
- **Reasoning**:
  - Complete minimum display structure
  - Has required fields: code, now, temp, text
  - Small enough to parse safely
  - Large enough to be valid

### Test 5: Add Icon
```json
{"code":"200","now":{"temp":"25","text":"晴","icon":"100"}}
```
- **Size**: 60 bytes
- **Expected**: Should work if test 4 works
- **Purpose**: Test if icon is needed for display

### Test 6: Add Humidity
```json
{"code":"200","now":{"temp":"25","text":"晴","icon":"100","humidity":"60"}}
```
- **Size**: 76 bytes
- **Expected**: Should work if test 5 works
- **Purpose**: Test with additional weather field

### Test 7: Full Minimal Weather
```json
{
  "code":"200",
  "now":{
    "temp":"25",
    "text":"晴",
    "icon":"100",
    "humidity":"60",
    "windDir":"东风",
    "windScale":"2"
  }
}
```
- **Size**: 111 bytes
- **Expected**: Should work if smaller tests work
- **Purpose**: Maximum minimal response with common fields
- **Still 74% smaller than full response** (428 bytes)

---

## How to Test

### Prerequisites
1. ESP8266 weather clock device
2. Mock Weather API running (this project)
3. Serial monitor (optional but recommended)
4. Access to device web interface

### Setup

**0. Configure Environment**

Server connection details are stored in `.env`. The API server is at **your-server-ip**:

```bash
# Copy .env.example to .env and verify settings
cp .env.example .env

# .env contents:
DEPLOY_TARGET=user@your-server-ip
DEPLOY_DIR=mock-weather-api
DEPLOY_PORT=8000
APP_NAME=mock-weather-api
```

**1. Deploy the API**
```bash
# Local development
bun run dev

# Or deploy to your server
./deploy/deploy.sh
```

**2. Configure ESP8266 Device**

Access device web interface at `http://DEVICE_IP/`:

- **API Host**: Your server IP (e.g., `192.168.1.200`)
- **City ID/Location**: Any value (e.g., `london` or `101010100`)
- **API Key**: Any value (not validated)

**3. Start with Safe Mode (Test 0)**

The device will default to test=0 (empty response) which is stable.

### Testing Procedure

**Option A: Via Device Configuration (Preferred)**

You can't easily add query parameters via the device UI, so use Option B or C.

**Option B: Via API Server Configuration**

Modify the API to return a specific test mode for your device IP:

```typescript
// In src/server/api/weather.ts
const clientIP = request.headers.get('x-forwarded-for') ||
                 request.headers.get('x-real-ip') || 'unknown';

if (clientIP === '192.168.1.XXX') {  // Your device IP
  const testMode = '4';  // Start with test 4
  // ... rest of switch logic
}
```

**Option C: Via Network Proxy/DNS**

Configure your network to rewrite URLs to include `?test=4` parameter.

### What to Watch For

#### Serial Monitor Output (if connected)

**Successful Parse:**
```
After fetch, buffer size=47
{"code":"200","now":{"temp":"25","text":"晴"}}
weatherNow Success!
Temperature: 25
```

**Failed Parse:**
```
After fetch, buffer size=47
{"code":"200","now":{"temp":"25","text":"晴"}}
ERROR: memory

User exception (panic/abort/assert)
[Device reboots]
```

#### Device Display

| Display | Meaning |
|---------|---------|
| `no_init` | Stable but no data (test=0 or parse failed safely) |
| `25°C 晴` | **🎉 SUCCESS!** Device parsed and displaying! |
| Blank screen | Device might be crashed |
| Continuous rebooting | Definitely crashed (reboot loop) |

#### Web Interface

- ✅ **Accessible** at `http://DEVICE_IP/` - Device is stable
- ❌ **Timeout/Connection refused** - Device crashed and rebooting

### Systematic Testing Approach

**1. Start Conservative (Test 3)**
```
Reason: Smaller = safer, test basic structure first
Expected: Might show "no_init" or partial display
```

**2. If Stable, Try Test 4**
```
Reason: Most likely minimum viable structure
Expected: Should display temperature and weather text
```

**3. If Test 4 Works, Try Test 5-7**
```
Reason: Get full feature display if possible
Expected: Progressive enhancement of display
```

**4. If Test 3 Crashes, Stay with Test 0**
```
Reason: No viable JSON structure found
Conclusion: Firmware truly can't handle ANY JSON
```

---

## Recording Results

### Data to Collect

For each test:

**Device Behavior:**
- [ ] Stable (no crash/reboot)
- [ ] Crashed immediately
- [ ] Reboot loop
- [ ] Display content: _______________

**Serial Output** (if available):
```
[Paste serial output here]
```

**Web Interface:**
- [ ] Accessible
- [ ] Timeout
- [ ] Response time: ___ ms

**Network Traffic** (if monitoring):
- Request seen: Yes/No
- Response code: ___
- Response size: ___ bytes

### Results Template

```markdown
## Test N Results

**Date**: YYYY-MM-DD HH:MM
**Device**: TJ-56-654 / Weather CLK V3.2
**Firmware**: (if known)

**Result**: STABLE / CRASH / REBOOT

**Display**: [Screenshot or description]

**Serial Output**:
```
[paste here]
```

**Notes**:
-
```

---

## Success Criteria

We've found the solution if:

1. ✅ Device remains stable (no crashes/reboots)
2. ✅ Device parses JSON successfully (no "ERROR: memory")
3. ✅ Device displays weather information (temp, text, etc.)
4. ✅ Web interface remains accessible
5. ✅ Response is smaller than full API response

**Bonus**: If we find the absolute minimum, we can optimize bandwidth and parsing time!

---

## Expected Outcomes

### Scenario 1: Test 4 Works! 🎉

**Result**: Minimal viable JSON found!

**Actions**:
1. Update default API response for ESP8266 to use test 4
2. Document the exact working JSON structure
3. Test with all 3 devices to confirm consistency
4. Update README and artifacts
5. Celebrate! The device works!

### Scenario 2: All Tests Crash 😢

**Result**: Firmware truly can't parse ANY JSON

**Conclusion**:
- The allocation itself fails (not structure issue)
- Heap fragmentation is insurmountable
- Only 0-byte response is viable
- Device is fundamentally broken for weather display

**Actions**:
1. Document that firmware bug is unfixable via API
2. Keep test=0 as stable default (device stable but no display)
3. Consider firmware reflashing as only real solution
4. Document alternative uses (clock-only mode, etc.)

### Scenario 3: Partial Success

**Result**: Some test modes work, others crash

**Example**: Test 3 works but test 4 crashes

**Actions**:
1. Use the smallest working test as default
2. Document limitations (e.g., "text field causes crash")
3. Explore workarounds (e.g., use numeric codes instead of text)
4. Update API to provide working minimal response

---

## Implementation Details

### API Code

```typescript
// src/server/api/weather.ts
.get('/v7/weather/now', ({ query, request }) => {
  const userAgent = request.headers.get('user-agent') || '';

  if (userAgent.includes('ESP8266HTTPClient')) {
    const testMode = query.test || '0';

    switch (testMode) {
      case '1': return { code: "200" };
      case '2': return { code: "200", now: {} };
      case '3': return { code: "200", now: { temp: "25" } };
      case '4': return { code: "200", now: { temp: "25", text: "晴" } };
      case '5': return { code: "200", now: { temp: "25", text: "晴", icon: "100" } };
      case '6': return { code: "200", now: { temp: "25", text: "晴", icon: "100", humidity: "60" } };
      case '7': return { code: "200", now: { temp: "25", text: "晴", icon: "100", humidity: "60", windDir: "东风", windScale: "2" } };
      default: return new Response('', { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': '0' } });
    }
  }

  return generateQWeatherNow(query);
})
```

### Response Sizes

| Test | Bytes | % of Full |
|------|-------|-----------|
| 0 | 0 | 0% |
| 1 | 14 | 3.3% |
| 2 | 23 | 5.4% |
| 3 | 34 | 7.9% |
| 4 | 47 | 11.0% |
| 5 | 60 | 14.0% |
| 6 | 76 | 17.8% |
| 7 | 111 | 25.9% |
| Full | 428 | 100% |

---

## Related Documentation

- [ESP8266-TEST-GUIDE.md](../ESP8266-TEST-GUIDE.md) - Quick testing instructions
- [FIRMWARE-ANALYSIS.md](../analysis/FIRMWARE-ANALYSIS.md) - Complete firmware analysis
- [CRASH-ANALYSIS-DEVICE-190.md](CRASH-ANALYSIS-DEVICE-190.md) - Original crash investigation
- [WHY-THIS-BUG-EXISTS.md](../analysis/WHY-THIS-BUG-EXISTS.md) - Root cause explanation

---

## Timeline

- **2026-01-10**: Initial crash discovered
- **2026-01-11**: Empty body workaround found (stable but no display)
- **2026-01-12**: Firmware dumped and analyzed
- **2026-01-15**: Minimal JSON testing approach implemented
- **TBD**: Physical device testing with test modes

---

## Hypothesis Confidence

**Test 4 Success Probability: 60%**

**Reasoning**:
- ✅ Complete minimum structure (code + now.temp + now.text)
- ✅ Only 47 bytes (much smaller than full response)
- ✅ Contains display-critical fields
- ⚠️ Unknown: Does firmware validate structure before allocating?
- ⚠️ Unknown: Are there other required fields we're missing?

**Test 3 Success Probability: 40%**

**Reasoning**:
- ✅ Even smaller (34 bytes)
- ✅ Has temperature (most important field)
- ❌ Missing text field (might be required)

**Test 7 Success Probability: 70%**

**Reasoning**:
- ✅ Most complete structure
- ✅ All common fields present
- ✅ Still 74% smaller than full response
- ⚠️ Larger size = slightly more risk

---

**Let's find out what works! 🚀**
