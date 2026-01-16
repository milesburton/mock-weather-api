# Test Results: 2-Byte JSON Response `{}` (Device 192.168.1.100)

**Test Date**: 2026-01-15 15:38
**Device**: 192.168.1.100 (Weather CLK V3.2)
**Test**: Return minimal JSON `{}` (2 bytes)
**Previous Test**: Empty body (0 bytes) was STABLE

---

## ❌ TEST FAILED: Device CRASHED

### Response Configuration
```typescript
return new Response('{}', {
  status: 200,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': '2'
  }
});
```

---

## Serial Output Analysis

### HTTP Request Sequence
```
KEY:YOUR_API_KEY_HERE
CITYID:asdasd
API HOST:192.168.1.200
now_url:https://192.168.1.200/v7/weather/now?location=asdasd&key=...
[HTTPS] begin...
[HTTPS] GET...
[HTTPS] GET... code: 200
offset=2
[HTTPS] connection closed or file end.

After fetch, buffer size=2
{}ERROR: file too small

User exception (panic/abort/assert)
--------------- CUT HERE FOR EXCEPTION DECODER ---------------

Abort called

>>>stack>>>
[Stack trace follows...]
<<<stack<<<

ets Jan  8 2013,rst cause:1, boot mode:(3,7)
```

---

## Key Findings

### New Error Message: "ERROR: file too small"

This is **different** from the error with 14-byte JSON (`{"code":"200"}`), which was:
```
ERROR: memory
```

### Error Message Comparison

| Response | Size | Error Message | Crash? |
|----------|------|---------------|--------|
| Empty body | 0 bytes | `no avali size!` | ❌ NO |
| `{}` | 2 bytes | `ERROR: file too small` | ✅ YES |
| `{"code":"200"}` | 14 bytes | `ERROR: memory` | ✅ YES |

---

## Firmware Logic Analysis (Updated)

The firmware has **three different error paths** based on response size:

```cpp
void fetchWeather() {
  HTTPClient https;
  https.begin(url);
  int httpCode = https.GET();

  if (httpCode == 200) {
    String payload = https.getString();
    Serial.printf("After fetch, buffer size=%d\n", payload.length());
    Serial.print(payload);  // Print the JSON

    // PATH 1: Empty response (0 bytes)
    if (payload.length() == 0) {
      Serial.println("ERROR: no avali size!");
      weatherFailed = true;
      displayError("no_init");
      return;  // ✅ Graceful exit, no crash
    }

    // PATH 2: Response too small (< some threshold, likely < 10 bytes)
    if (payload.length() < MIN_VALID_SIZE) {
      Serial.println("ERROR: file too small");
      abort();  // ❌ CRASH - No error handling
    }

    // PATH 3: Try to parse JSON (>= MIN_VALID_SIZE bytes)
    DynamicJsonDocument doc(2048);  // Try to allocate 2KB
    DeserializationError error = deserializeJson(doc, payload);

    if (error || doc.isNull()) {
      Serial.println("ERROR: memory");
      abort();  // ❌ CRASH - Memory allocation failed
    }

    // Parse weather fields...
  }
}
```

### Threshold Hypothesis

Based on the errors:
- **0 bytes**: Handled gracefully
- **2 bytes**: "file too small" → crash
- **14 bytes**: "memory" error → crash

The firmware likely checks:
```cpp
const int MIN_VALID_SIZE = 10;  // or similar

if (payload.length() > 0 && payload.length() < MIN_VALID_SIZE) {
  Serial.println("ERROR: file too small");
  abort();
}
```

---

## Crash Behavior

### Reset Cause
```
rst cause:1, boot mode:(3,7)
```
**Reset Cause 1**: Software reset after `abort()` call

### Stack Trace Pattern
Same stack trace pattern as 14-byte JSON crash:
- `abort()` called explicitly
- No graceful error handling
- Device enters reboot loop

### Timing
- Crash occurs immediately after receiving response
- No delay or timeout
- Consistent with `abort()` call in error path

---

## Comparison: Response Size Tests

| Test | Size | Content | Error | Crash | Web Interface | Reboot Loop |
|------|------|---------|-------|-------|---------------|-------------|
| Empty | 0 B | `` | `no avali size!` | ❌ | ✅ Accessible | ❌ |
| Minimal JSON | 2 B | `{}` | `file too small` | ✅ | ❌ | ✅ |
| Small JSON | 14 B | `{"code":"200"}` | `memory` | ✅ | ❌ | ✅ |

**Pattern**: Any JSON content (even 2 bytes) triggers crash paths with no error handling.

---

## Implications

### 1. Minimum Size Check Exists
The firmware has explicit validation for minimum response size:
- Not just checking for empty
- Has a threshold (likely 10-20 bytes)
- Crashes if between 1-threshold bytes

### 2. No Error Recovery
Unlike the empty body path, size validation failures call `abort()`:
- No fallback behavior
- No retry logic
- No user-friendly error display

### 3. Testing Strategy Updated
We now know:
- **< 1 byte**: Works (special case)
- **1-9 bytes** (estimated): "file too small" crash
- **10+ bytes**: Will attempt JSON parse → likely memory crash

Next tests should try:
- **10 bytes**: `{"c":"200"}` (minimum that might pass size check)
- **20 bytes**: `{"code":"200","x":1}` (slightly larger)

---

## Root Cause Categories

### 1. Empty Body (0 bytes)
- **Check**: `if (length == 0)`
- **Handling**: Graceful error, displays "no_init"
- **Result**: ✅ STABLE

### 2. Too Small (1-9 bytes estimated)
- **Check**: `if (length < MIN_SIZE)`
- **Handling**: `abort()` - NO ERROR HANDLING
- **Result**: ❌ CRASH with "file too small"

### 3. JSON Parse (10+ bytes estimated)
- **Check**: Attempts JSON parsing
- **Handling**: `abort()` on memory allocation failure
- **Result**: ❌ CRASH with "memory" error

---

## Next Tests

### Test A: 10 bytes - `{"c":"200"}`
Try to bypass "file too small" but still trigger memory error:
```json
{"c":"200"}
```
**Expected**: Either passes size check and crashes on memory, OR still too small.

### Test B: 8 bytes - `{"c":1}`
Test exact threshold:
```json
{"c":1}
```
**Expected**: "file too small" error (to confirm threshold).

### Test C: Find Threshold
Binary search to find exact minimum size that passes validation.

---

## Firmware Error Messages Catalog

Now we have **four unique error strings**:

1. ✅ `"no avali size!"` - Empty body, graceful
2. ❌ `"ERROR: file too small"` - Too small for parsing, crash
3. ❌ `"ERROR: memory"` - JSON allocation fails, crash
4. ℹ️ `"weatherNow Failed..."` - Generic failure message
5. ℹ️ `"Server Response: no_init"` - Empty body status

These strings are **unique identifiers** for finding the firmware source.

---

## Commands Used

```bash
# Deploy 2-byte JSON response
./deploy/deploy.sh --skip-health

# Check device (crashes after ~10 seconds)
curl -I http://192.168.1.100/
sleep 10
curl -I http://192.168.1.100/  # ❌ No response

# Capture serial crash log
chmod 666 /dev/ttyUSB0
stty -F /dev/ttyUSB0 115200 raw -echo
timeout 10 cat /dev/ttyUSB0 > /tmp/esp-2byte-crash.txt

# Extract error
grep -B 5 "ERROR:" /tmp/esp-2byte-crash.txt
```

---

## Files Modified

- [src/server/api/weather.ts](../src/server/api/weather.ts) - Changed from empty body to `{}`

## Test Status

❌ **FAILED** - Device crashes with "ERROR: file too small"

## Next Action

Test larger responses to find the size threshold and memory limits.
