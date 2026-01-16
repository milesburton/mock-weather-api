# ESP8266 Serial Debug Session

## Session Date: 2026-01-15

### Hardware Setup
- **Serial Device**: `/dev/ttyUSB0` (USB-to-Serial adapter via usbipd-win)
- **Baud Rate**: 115200
- **Device**: Weather CLK V3.2

---

## Initial Serial Capture (8 seconds)

### Key Findings

1. **Firmware Version Confirmed**: `Weather CLK V3.2`
2. **Watchdog Reset Detected**: `wdt reset` in output confirms WDT trigger
3. **Reset Cause**: `rst cause:4` = External reset (watchdog)
4. **Boot Mode**: `(3,7)` = Normal boot from flash
5. **RAM Available**: `41960 Byte  3796 Byte`
6. **Target URL**: `https://192.168.1.200/v7/weather/now?lo...`

### Full Output

```
000
3ffffd40:  3ffffec0 3ffffe90 0000000c 40100ce4
3ffff00000000 3fff0590
3ffffd80:  3ffffe90 3ffe83c4 00000040 4020001 00000020 3fff53bc 00000000
3ffffdc0:  00000001 0000002ffffdf0:  00000001 00000020 3fff38c4 40100ce4
3ffffe00:  00 3fff0590
3ffffe30:  3ffffe90 00000008 3ffffe40 40210200 <2656666 7a697320 34313d65 0011000a
3ffffe60:  00000000 0000
3ffffe90:  00000000 00000000 0000000e 0000008a
3ffffea0: f30 3fffff14
3ffffed0:  3fffff10 3fff0590 0000000e 4020c0b700000000 3fff3814 4020dcba
3fffff10:  00000000 00000000 3ff40:  3ffe866c 3ffefa24 3fff0590 40203cfd
3fffff50:  00000000000
3fffff80:  00000000 000d000f 00000000 4022635c
3fff 3fff0740 40212304
3fffffc0:  feefeffe feefeffe 3fffdab0 40
 ets Jan  8 2013,rst cause:4, boot mode:(3,7)

wdt reset

chksum 0x2b
csum 0x2b
v000806f0
~ld


Weather CLK V3.2
RAM: 41960 Byte  3796 Byte
eep inited
:c8381f8c82b64e72ba88a229fc09eb2
weather_cityid:asdasd
weatyte  3232 Byte
H........................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................
0:0:7
192.168.1.200
now_url:https://192.168.1.200/v7/weather/now?lo
```

### Analysis

**Stack Trace Visible**: The initial output shows a stack dump with memory addresses:
- `3ffffd40` through `3fffffc0` are stack addresses
- These indicate where in memory the crash occurred
- The addresses point to ESP8266 IRAM/DRAM regions

**Reset Cause 4**: External System Reset (watchdog timer triggered)
- This confirms the 8-10 second watchdog timeout theory
- The device is crashing consistently on the same operation

**Debug Output Present**: The firmware has debug print statements:
- `Weather CLK V3.2` - Version identifier
- `eep inited` - EEPROM initialized
- `weather_cityid:asdasd` - City ID from config
- `now_url:https://192.168.1.200/v7/weather/now?lo...` - Shows URL being requested

**Long String of 'H' Characters**: Likely corrupted output or display buffer being dumped

---

## Next Steps

### 1. Capture Full Request/Response/Crash Cycle
Need to capture 30+ seconds to see:
- HTTP request being made
- Response received (if any debug output)
- Exact point of crash
- Any error messages before WDT reset

### 2. Test Different Response Scenarios
While monitoring serial output, test:
- Empty body (0 bytes)
- Minimal JSON `{"code":"200"}`
- Full QWeather response
- Malformed JSON

Compare serial output for each to identify exact failure point.

### 3. Search for Firmware Source
Now that we have version string "Weather CLK V3.2", search:
- GitHub/Gitee for "Weather CLK V3.2"
- Chinese maker forums (Bilibili, CSDN)
- 56dz.com official site

### 4. Decode Stack Addresses
Use ESP8266 exception decoder to map memory addresses to function names:
- Need the compiled `.elf` file (from firmware source)
- Or use ESP Exception Decoder tool with partial info

---

## Serial Access Commands

### Check for Serial Device
```bash
ls -la /dev/ttyUSB*
```

### ⚠️ IMPORTANT: Serial Port Timeout Warning

**Do NOT listen to the serial port for more than 30 seconds.** The serial connection may not close properly, requiring manual intervention or device reset. Always use explicit timeouts when capturing serial output.

### Capture Serial Output (with timeout)
```bash
# Short capture (8 seconds) - RECOMMENDED
stty -F /dev/ttyUSB0 115200 raw -echo && timeout 8 cat /dev/ttyUSB0 > /tmp/esp8266-output.txt 2>&1 || true
cat /tmp/esp8266-output.txt

# Maximum safe capture (30 seconds) - DO NOT EXCEED
stty -F /dev/ttyUSB0 115200 raw -echo && timeout 30 cat /dev/ttyUSB0 > /tmp/esp8266-output.txt 2>&1 || true
cat /tmp/esp8266-output.txt
```

### Continuous Monitoring (NOT RECOMMENDED)
```bash
# WARNING: This may not close properly! Use timeout-based captures instead.
# stty -F /dev/ttyUSB0 115200 raw -echo && cat /dev/ttyUSB0 | tee /tmp/esp8266-live.log
```

---

## Notes

- USB device may need to be re-attached via usbipd-win after disconnection
- The device appears to be one of the three devices (likely 192.168.1.102, 192.168.1.101, or 192.168.1.100)
- Need to identify which device this is by checking the request pattern in nginx logs
