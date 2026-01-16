# ESP8266 Weather Clock Firmware

**Model**: TJ-56-654 Weather Clock (Weather CLK V3.2)
**Manufacturer**: 56dz.com (伍陆电子)
**Extracted**: 2026-01-15

---

## Firmware Binary

**File**: `esp8266-firmware-backup.bin`
**Size**: 1,048,576 bytes (1MB)
**MD5**: `81cdbb6648a330fa36459397826df653`
**Format**: ESP8266 flash dump

### Validation
```bash
# Verify file integrity
md5sum esp8266-firmware-backup.bin
# Should output: 81cdbb6648a330fa36459397826df653

# Check magic bytes (should be: e9 02 02)
hexdump -C esp8266-firmware-backup.bin | head -1
# Should show: e9 02 02 22 80 f4 10 40...
```

---

## Quick Analysis

### Extract strings
```bash
strings esp8266-firmware-backup.bin > firmware-strings.txt
```

### Search for specific strings
```bash
# Find error messages
grep -i "error\|memory\|avali" firmware-strings.txt

# Find API URLs
grep -E "http|qweather|/v7/" firmware-strings.txt

# Find weather-related strings
grep -i "weather\|forecast\|temperature" firmware-strings.txt
```

### Key Strings Found

**Error messages**:
- `"no avali size!"` (typo: should be "available")
- `"file too small"`
- `"memory"`
- `"ERROR: %s"`

**Debug messages**:
- `"After fetch, buffer size=%d"`
- `"==weatherNow Str== "`
- `" == weatherForecast== "`
- `"weatherNow Failed..."`

**API configuration**:
- Default host: `mf4bj6h5mw.re.qweatherapi.com`
- Endpoints: `/v7/weather/now`, `/v7/weather/3d`

---

## Reflashing Instructions

### Requirements
- esptool (v5.1.0 or later)
- ESP8266 in bootloader mode (GPIO0 held LOW during boot)
- USB-to-serial adapter

### Backup Current Firmware (if not done)
```bash
esptool --port /dev/ttyUSB0 --baud 115200 \
  read_flash 0x00000 0x100000 backup-$(date +%Y%m%d).bin
```

### Restore Firmware
```bash
# WARNING: This will erase all configuration (WiFi, API keys, etc.)
esptool --port /dev/ttyUSB0 --baud 115200 \
  write_flash 0x00000 esp8266-firmware-backup.bin
```

### Verify Flash
```bash
esptool --port /dev/ttyUSB0 --baud 115200 \
  verify_flash 0x00000 esp8266-firmware-backup.bin
```

---

## Known Bugs in This Firmware

### 1. Memory Allocation Crash (10+ byte responses)
- Tries to allocate 2048 bytes for JSON parsing
- Heap fragmentation after WiFi/TLS initialization
- Allocation fails → calls `abort()` → device reboots

**Workaround**: Return empty HTTP 200 response (0 bytes)

### 2. Size Check Crash (1-9 byte responses)
- Firmware checks if response is "too small"
- Calls `abort()` on responses < 10 bytes
- No error recovery

**Workaround**: Return empty HTTP 200 response (0 bytes) OR 10+ bytes (will hit bug #1)

### 3. Only Empty Body Handled Gracefully
- 0-byte response triggers special case
- Displays "no_init" error message
- Device remains stable

**Solution**: This is the only stable response size

---

## Alternative Firmware Options

Instead of using this buggy firmware, consider:

### 1. ESPHome
```yaml
# example configuration
esphome:
  name: weather-clock
  platform: ESP8266
  board: nodemcuv2

display:
  - platform: ssd1306_i2c
    # ... display configuration

sensor:
  - platform: homeassistant
    entity_id: weather.home
    # ... weather sensor configuration
```

### 2. Tasmota
With custom display driver for the specific hardware.

### 3. Arduino Custom Firmware
Write your own with proper error handling:
- Use `StaticJsonDocument<512>` instead of `DynamicJsonDocument(2048)`
- Check heap before allocation: `ESP.getFreeHeap()`
- Never call `abort()` - display errors gracefully

---

## Documentation

Complete investigation and analysis:
- [ESP8266-FIRMWARE-BUG.md](docs/ESP8266-FIRMWARE-BUG.md) - Bug description
- [FIRMWARE-ANALYSIS.md](docs/FIRMWARE-ANALYSIS.md) - **Complete analysis** ⭐
- [MISSION-ACCOMPLISHED.md](docs/MISSION-ACCOMPLISHED.md) - Investigation summary
- [WHY-THIS-BUG-EXISTS.md](docs/WHY-THIS-BUG-EXISTS.md) - Why it shipped
- [TEST-RESULTS-SUMMARY.md](docs/TEST-RESULTS-SUMMARY.md) - All test results

---

## Support

This firmware dump and analysis is for:
- **Educational purposes** - Understanding ESP8266 firmware bugs
- **Backup purposes** - In case device gets bricked
- **Reverse engineering** - Improving hobby electronics quality
- **Community contribution** - Helping other TJ-56-654 owners

**Not for**:
- Commercial redistribution
- Unauthorized firmware modification
- Selling as "fixed" firmware without proper attribution

---

## License

This firmware binary is:
- **Original copyright**: 56dz.com (伍陆电子)
- **Extracted for**: Debugging and analysis purposes
- **Distribution**: Educational and backup use only

Analysis documentation (MD files) is:
- **Created by**: Claude Code investigation
- **License**: CC BY 4.0 (attribution required)

---

*Firmware extracted and documented: 2026-01-15*
*Extraction method: Brute force chunked reading with retry logic*
