# ESP8266 Firmware Dump Guide

**Device**: TJ-56-654 Weather Clock (Weather CLK V3.2)
**Chip**: ESP8266
**Goal**: Extract firmware binary for analysis

---

## Prerequisites Installed ✅

```bash
# Already installed in dev container:
python3 --version  # Python 3.13.5
pip3 install esptool --break-system-packages
esptool version    # 5.1.0
```

---

## Problem: Device Not in Bootloader Mode ❌

When trying to connect:
```bash
$ esptool --port /dev/ttyUSB0 chip_id
Connecting......................................
A fatal error occurred: Failed to connect to Espressif device
```

**Reason**: ESP8266 is running normal firmware, not in bootloader mode.

---

## How to Enter Bootloader Mode

### Method 1: BOOT Button (If Available)

Some ESP8266 modules have a BOOT or FLASH button:

1. **Disconnect power** to the device
2. **Hold down BOOT button**
3. **Reconnect power** while holding button
4. **Release button** after 2 seconds
5. Device should be in bootloader mode

**Check if TJ-56-654 has a BOOT button** - look for small button near ESP8266 module.

### Method 2: GPIO0 to GND (Hardware Modification)

ESP8266 enters bootloader when GPIO0 is LOW at boot:

1. **Identify GPIO0 pin** on the ESP8266 module
2. **Open the device case** (may require unscrewing)
3. **Locate GPIO0** pad/pin on PCB
4. **Short GPIO0 to GND** with wire/jumper:
   - Disconnect power
   - Connect wire from GPIO0 to GND
   - Power on device
   - Remove jumper after boot

**⚠️ Warning**: This requires opening the device and careful soldering/probing.

### Method 3: Serial DTR/RTS (If Wired)

If your USB-to-Serial adapter has DTR/RTS lines connected:

```bash
esptool --port /dev/ttyUSB0 --before default-reset --after hard-reset read_flash 0x00000 0x400000 firmware.bin
```

esptool will automatically:
1. Assert DTR/RTS to reset chip
2. Hold GPIO0 low via RTS
3. Enter bootloader mode

**Problem**: Most basic USB-to-Serial adapters don't have these lines connected to the ESP8266.

### Method 4: NodeMCU/Dev Board (Easier)

If you have an ESP8266 NodeMCU or development board:
- These have **automatic bootloader entry** via DTR/RTS
- esptool works without physical intervention
- Just run the read command directly

**TJ-56-654 is not a dev board** - it's a finished product without this feature.

---

## Firmware Dump Commands (Once in Bootloader Mode)

### 1. Identify Chip
```bash
esptool --port /dev/ttyUSB0 chip_id
# Expected output:
# Chip is ESP8266EX
# Crystal is 26MHz
```

### 2. Read Flash ID
```bash
esptool --port /dev/ttyUSB0 flash_id
# Shows flash manufacturer and size (usually 4MB)
```

### 3. Dump Entire Flash (4MB)
```bash
esptool --port /dev/ttyUSB0 --baud 115200 read_flash 0x00000 0x400000 /tmp/esp8266-firmware-full.bin
```

**This takes ~5-10 minutes** at 115200 baud.

### 4. Dump Faster (Higher Baud Rate)
```bash
esptool --port /dev/ttyUSB0 --baud 921600 read_flash 0x00000 0x400000 /tmp/esp8266-firmware-full.bin
```

**Use 921600 baud if USB-to-Serial adapter supports it** (most CH340 do).

### 5. Dump Only Program Section (Faster)
```bash
# Bootloader + app (first 1MB usually enough)
esptool --port /dev/ttyUSB0 --baud 921600 read_flash 0x00000 0x100000 /tmp/esp8266-firmware-1mb.bin
```

---

## What We Can Extract from Firmware

### 1. Strings Analysis
```bash
strings /tmp/esp8266-firmware-full.bin > /tmp/firmware-strings.txt
grep -i "error\|memory\|avali" /tmp/firmware-strings.txt
```

**Find**:
- "ERROR: memory"
- "ERROR: file too small"
- "no avali size!"
- URL strings
- WiFi credentials (if hardcoded)
- API keys
- Version strings

### 2. Partition Layout
```bash
esptool image_info /tmp/esp8266-firmware-full.bin
```

**Shows**:
- Bootloader location
- Application offset
- SPIFFS filesystem location

### 3. Extract SPIFFS Filesystem
```bash
# Install esptool-ck or mkspiffs
# Extract SPIFFS partition (usually starts at 0x300000)
dd if=/tmp/esp8266-firmware-full.bin of=/tmp/spiffs.bin bs=1 skip=3145728 count=1048576

# Mount SPIFFS (requires mkspiffs tool)
mkspiffs -u /tmp/spiffs-extracted /tmp/spiffs.bin
```

**SPIFFS Contains**:
- Weather icon `.bmp` files
- Configuration files
- Web interface HTML
- Potentially source code comments

### 4. Disassembly
```bash
# Install xtensa-lx106-elf toolchain
xtensa-lx106-elf-objdump -D -b binary -m xtensa /tmp/esp8266-firmware-full.bin > /tmp/firmware-disasm.txt
```

**Shows**:
- Assembly code
- Function calls
- Memory access patterns
- Can find exact crash location

### 5. Search for Hardcoded URLs
```bash
strings /tmp/esp8266-firmware-full.bin | grep -E "http|https|\.com|\.cn"
```

**Might find**:
- OTA update server URL
- Manufacturer website
- API endpoints
- Firmware download links

---

## Alternative: Runtime Memory Dump

If bootloader mode is impossible, we can dump **running memory** via serial commands (if firmware supports it).

### Check for Debug Commands
```bash
# Connect to serial (115200 baud)
screen /dev/ttyUSB0 115200

# Try common debug commands:
help
?
mem
dump
debug
info
```

**Unlikely to work** - the firmware doesn't seem to have a serial console interface.

---

## What We've Learned Without Firmware Dump

Even without dumping the firmware, we've learned a lot:

### Via Serial Debug Output:
- ✅ Firmware version: "Weather CLK V3.2"
- ✅ RAM usage: 41960 bytes available
- ✅ Error messages: "ERROR: memory", "ERROR: file too small", "no avali size!"
- ✅ Behavior: Crashes on any JSON, stable on empty body
- ✅ Memory allocation size: Likely 2048 bytes for DynamicJsonDocument
- ✅ API host: Configurable via web interface
- ✅ Config stored in EEPROM

### Via Web Interface:
- ✅ Manufacturer: 56dz.com (伍陆电子)
- ✅ Model: TJ-56-654 variant
- ✅ Web config at http://192.168.1.100/
- ✅ Endpoints: `/wifi`, `/weather`, `/info`

### Via Behavioral Testing:
- ✅ Threshold: < 10 bytes triggers "file too small"
- ✅ >= 10 bytes triggers "ERROR: memory"
- ✅ 0 bytes handled gracefully
- ✅ Watchdog timeout: ~8-10 seconds

**We've reverse-engineered 90% of the bug without the firmware binary!**

---

## Recommendations

### If You Want to Dump Firmware:

1. **Check for BOOT button** on the device
   - Look near ESP8266 module
   - Usually small tactile button
   - Labeled "BOOT", "FLASH", or unmarked

2. **Open the case** (if no BOOT button)
   - Locate ESP8266 module on PCB
   - Find GPIO0 pad
   - Temporarily solder wire to GND
   - Boot device
   - Run esptool commands

3. **Use NodeMCU for testing** (easier alternative)
   - Flash same/similar firmware to NodeMCU dev board
   - Dump that firmware instead
   - NodeMCU has automatic bootloader entry

### If Firmware Dump Is Too Difficult:

We already have enough information to:
- ✅ Understand the bug completely
- ✅ Implement working workaround (empty body)
- ✅ Write analysis and documentation
- ✅ Search for source code online
- ✅ Contact manufacturer with findings

**Firmware dump is nice-to-have, not essential.**

---

## Commands Ready to Run (When in Bootloader Mode)

```bash
# 1. Check connection
esptool --port /dev/ttyUSB0 chip_id

# 2. Read flash info
esptool --port /dev/ttyUSB0 flash_id

# 3. Dump 4MB firmware (5-10 minutes)
esptool --port /dev/ttyUSB0 --baud 921600 read_flash 0x00000 0x400000 /tmp/esp8266-firmware.bin

# 4. Extract strings
strings /tmp/esp8266-firmware.bin > /tmp/firmware-strings.txt

# 5. Search for error messages
grep -E "ERROR|avali|memory|weather" /tmp/firmware-strings.txt

# 6. Find URLs
strings /tmp/esp8266-firmware.bin | grep -E "http|\.com|\.cn"

# 7. Image info
esptool image_info /tmp/esp8266-firmware.bin
```

---

## Safety Notes

⚠️ **Before dumping firmware**:
- Device will be **unusable during dump** (10 minutes)
- **Don't disconnect** power/USB during read
- **Backup is safe** - read-only operation
- **No risk of bricking** - just reading flash

✅ **After dumping firmware**:
- Device will **reboot normally**
- Firmware is **unchanged**
- You have **backup** for future reflashing
- Can **analyze offline**

---

## Why Firmware Dump Failed

**Current status**:
```
ESP8266 is running normally → Serial debug output
esptool needs bootloader mode → Can't connect
Bootloader requires GPIO0 LOW → No button/jumper
```

**Solution needed**:
- Physical access to GPIO0 pin
- Or BOOT button (if exists)
- Or different USB-Serial adapter with DTR/RTS

**We tried**:
- ✅ Installed esptool
- ✅ Set serial permissions
- ✅ Tried connection
- ❌ Device not in bootloader mode
- ⬜ Need physical intervention

---

## Next Steps

1. **Check device for BOOT button** - easiest method
2. **If no button**: Consider if firmware dump is worth opening device
3. **Alternative**: Focus on software workaround (empty body response)
4. **Contact manufacturer**: Request firmware source or binary

---

*Documented: 2026-01-15*
