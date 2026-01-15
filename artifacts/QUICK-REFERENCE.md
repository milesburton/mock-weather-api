# ESP8266 Weather Clock - Quick Reference Card

**1-page reference for the impatient** 🚀

---

## ⚡ THE PROBLEM

**Device**: 56dz.com TJ-56-654 Weather Clock (Weather CLK V3.2)
**Symptom**: Crashes and reboots when receiving JSON from custom API
**Error**: Shows "ERROR: memory" or "ERROR: file too small" on serial

---

## ✅ THE SOLUTION (5 MINUTES)

Return **empty HTTP 200 response (0 bytes)**:

```typescript
// TypeScript/Node.js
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

```python
# Python/Flask
if 'ESP8266HTTPClient' in request.user_agent.string:
    return '', 200, {'Content-Type': 'application/json; charset=utf-8'}
```

```nginx
# Nginx
if ($http_user_agent ~* "ESP8266HTTPClient") {
    return 200 "";
}
```

**Result**: Device shows "no_init" error but stays stable ✅

---

## 📊 RESPONSE SIZE TABLE

| Size | Content | Result | Error |
|------|---------|--------|-------|
| 0 B | Empty | ✅ STABLE | `no avali size!` (graceful) |
| 2 B | `{}` | ❌ CRASH | `file too small` |
| 10 B | `{"c":"200"}` | ❌ CRASH | `memory` |
| Any JSON | 10+ bytes | ❌ CRASH | `memory` |

**Only 0 bytes works!**

---

## 🔍 ERROR MESSAGES

```
ERROR: no avali size!        → 0 bytes (OK, device stable)
ERROR: file too small        → 1-9 bytes (CRASH)
ERROR: memory                → 10+ bytes (CRASH)
weatherNow Failed...         → Weather fetch failed
no_init                      → Display error code
```

**If you see these, you're in the right place!**

---

## 🎯 ROOT CAUSE

```c
// Firmware tries to allocate 2048 bytes for JSON:
DynamicJsonDocument doc(2048);

// But after WiFi/TLS init, heap is fragmented:
// - WiFi: ~10KB, TLS: ~20KB, HTTP: ~5KB
// - Available contiguous: < 2KB
// → Allocation FAILS → calls abort() → CRASH
```

**Why empty body works**: Special case checked BEFORE allocation.

---

## 🛠️ FIRMWARE INFO

**File**: `artifacts/firmware/esp8266-firmware-backup.bin`
**Size**: 1,048,576 bytes (1MB)
**MD5**: `81cdbb6648a330fa36459397826df653`
**Version**: Weather CLK V3.2
**Default API**: `mf4bj6h5mw.re.qweatherapi.com`

---

## 📍 DEVICE IDENTIFIERS

- Model: **TJ-56-654** Weather Clock
- Manufacturer: **56dz.com** (伍陆电子)
- Firmware: **Weather CLK V3.2**
- Error typo: **"no avali size!"** (unique identifier!)
- Default host: **mf4bj6h5mw.re.qweatherapi.com**

---

## 📚 DOCUMENTATION

| File | Purpose | Time |
|------|---------|------|
| [README.md](README.md) | Main guide | 10 min |
| [SEARCHABLE-INDEX.md](SEARCHABLE-INDEX.md) | Find your error | 5 min |
| [FIRMWARE-ANALYSIS.md](analysis/FIRMWARE-ANALYSIS.md) | Deep dive | 20 min |
| [WHY-THIS-BUG-EXISTS.md](analysis/WHY-THIS-BUG-EXISTS.md) | Context | 10 min |

---

## 🔧 ALTERNATIVES

### Option 1: Empty Body (EASIEST)
**Time**: 5 min | **Effort**: Low | **Result**: Stable, no weather

### Option 2: ESPHome (RECOMMENDED)
**Time**: 2-3 hrs | **Effort**: Medium | **Result**: Stable + weather

### Option 3: Binary Patch
**Time**: 4-8 hrs | **Effort**: High | **Risk**: Can brick device

---

## 💾 FIRMWARE EXTRACTION

```bash
# Use the proven working script:
cd artifacts/firmware
chmod +x dump-firmware-chunked.sh

# Put device in bootloader mode (GPIO0 LOW during boot)
# Then run:
./dump-firmware-chunked.sh

# Takes ~8 minutes, succeeds even with serial issues
```

---

## 🌐 API ENDPOINTS

Device expects:
- `/v7/weather/now?location={city}&key={key}` - Current weather
- `/v7/weather/3d?location={city}&key={key}` - 3-day forecast

Web interface (no auth):
- `http://{device-ip}/` - Main page
- `http://{device-ip}/wifi` - WiFi config
- `http://{device-ip}/weather` - Weather config

---

## 🎓 KEY LEARNINGS

1. **Only 0 bytes is stable** - Everything else crashes
2. **Memory allocation fails** - Not enough contiguous heap
3. **Typo is unique** - "avali" helps identify firmware
4. **Chunked dump works** - 64KB chunks + retry = success
5. **Empty body = graceful** - Special case in firmware

---

## ✅ CHECKLIST

- [ ] Read this card (you're here!)
- [ ] Confirm your device matches (TJ-56-654, 56dz.com, error messages)
- [ ] Implement empty body fix (5 minutes)
- [ ] Test device stability
- [ ] Read full docs if interested
- [ ] Star the repo (helps others find it!)

---

## 📞 HELP

**Found via search?** Open an issue with:
- Search terms that worked
- Your device model
- Whether fix worked

**Need more detail?** See [README.md](README.md)

---

## 🎉 SAVED TIME

**Without this**: 12-16 hours of debugging
**With this**: 5 minutes to fix
**Time saved**: ~12 hours per person

**You're welcome!** 😊

---

*Quick reference v1.0 - 2026-01-15*
*For complete investigation: see artifacts/README.md*
