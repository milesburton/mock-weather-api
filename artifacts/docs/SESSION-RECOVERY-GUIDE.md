# Session Recovery Guide - ESP8266 Debug Project

**Last Updated**: 2026-01-15

This document allows quick recovery of context if the debugging session crashes or needs to restart.

---

## Quick Context Summary

### What We're Debugging
Three ESP8266-based weather clocks (firmware: Weather CLK V3.2) that crash when accessing our mock QWeather API at `https://192.168.1.200`.

### Root Cause (CONFIRMED via Serial Debug)
**Memory allocation failure** - The firmware successfully receives HTTP 200 responses but crashes when trying to allocate a `DynamicJsonDocument` buffer for JSON parsing.

**Evidence**: Serial output shows:
```
{"code":"200"}ERROR: memory
User exception (panic/abort/assert)
Abort called
```

### Current Status
- ✅ Serial debug access confirmed (via `/dev/ttyUSB0`)
- ✅ Root cause identified for Device 3 (192.168.1.100)
- ✅ Deployment infrastructure documented
- ⬜ Need to test different response strategies
- ⬜ Need to search for firmware source code

---

## Device Information

| Device | IP | Firmware | Issue | Current Workaround |
|--------|-----|----------|-------|-------------------|
| Device 1 | 192.168.1.102 | Weather CLK V3.2 | Crashes on HTTP 200 | nginx returns 503 |
| Device 2 | 192.168.1.101 | Weather CLK V3.2 | Crashes on JSON content | nginx returns 503 |
| Device 3 | 192.168.1.100 | Weather CLK V3.2 | Memory allocation error | nginx returns 503 |

**WiFi Network**: HomeNetwork (password in serial logs)

---

## Infrastructure

### Deployment Server
- **Host**: 192.168.1.200
- **Hostname**: docker
- **User**: miles
- **SSH Access**: ✅ Confirmed working
- **Deploy Dir**: `/home/miles/mock-weather-api`

### SSH Commands
```bash
# Quick SSH access
./deploy/ssh.sh

# Run remote command
./deploy/ssh.sh "docker compose ps"

# View logs
./deploy/logs.sh

# Check status
./deploy/status.sh

# Restart services
./deploy/restart.sh

# Deploy changes
./deploy/deploy.sh
```

### Services Running
- **Mock Weather API**: Port 8000 (HTTP), behind nginx proxy
- **Nginx**: Port 443 (HTTPS with self-signed cert)
- **Network**: `home-lab-deploy-network` (shared nginx proxy)

---

## Serial Debug Access

### Check Device Connection
```bash
ls -la /dev/ttyUSB0
```

If permission denied:
```bash
chmod 666 /dev/ttyUSB0
```

If device missing, reattach via Windows:
```powershell
# In Windows PowerShell as Administrator
usbipd list
usbipd attach --wsl --busid X-X

# Then in WSL (outside container):
wsl sudo modprobe ftdi_sio
wsl sudo modprobe usbserial
```

### Capture Serial Output

**Short capture (5-10 seconds for quick checks):**
```bash
stty -F /dev/ttyUSB0 115200 raw -echo && \
timeout 8 cat /dev/ttyUSB0 > /tmp/esp-quick.txt || true && \
head -100 /tmp/esp-quick.txt
```

**Full crash cycle (30 seconds):**
```bash
stty -F /dev/ttyUSB0 115200 raw -echo && \
timeout 30 cat /dev/ttyUSB0 > /tmp/esp-full.txt || true && \
echo "Captured $(wc -l < /tmp/esp-full.txt) lines" && \
tail -200 /tmp/esp-full.txt | head -100
```

**IMPORTANT**:
- Always use `timeout` to prevent hanging
- Redirect to file first, then read the file with `head`/`tail`
- Never `cat` the full output (use `head`/`tail` for large files)

---

## Project Structure

### Key Files

**Documentation:**
- [ESP8266-FIRMWARE-BUG.md](ESP8266-FIRMWARE-BUG.md) - Original investigation notes
- [CRASH-ANALYSIS-DEVICE-190.md](CRASH-ANALYSIS-DEVICE-190.md) - Serial debug findings
- [SERIAL-DEBUG-SESSION.md](SERIAL-DEBUG-SESSION.md) - Session notes

**Configuration:**
- [nginx.conf](../nginx.conf) - Proxy config with ESP8266 workarounds
- [.env](../.env) - Deployment config (DEPLOY_TARGET=user@192.168.1.200)
- [docker-compose.yml](../docker-compose.yml) - Local services
- [docker-compose.nginx.yml](../docker-compose.nginx.yml) - Nginx proxy

**Backend Code:**
- [src/server/api/weather.ts](../src/server/api/weather.ts) - QWeather API endpoints
- [src/server/lib/weather.ts](../src/server/lib/weather.ts) - Response generation

### Current Backend State

The `/v7/weather/now` endpoint returns:
```typescript
return { code: "200" };  // Minimal for debugging
```

The nginx config returns HTTP 503 for all three ESP8266 devices (192.168.1.102, 192.168.1.101, 192.168.1.100).

---

## Common Tasks

### 1. Test Different Response for ESP8266

**Option A: Empty body (0 bytes)**
```typescript
// In src/server/api/weather.ts
if (userAgent.includes('ESP8266HTTPClient')) {
  return new Response('', {
    status: 200,
    headers: { 'Content-Length': '0' }
  });
}
```

**Option B: Very minimal JSON**
```typescript
return new Response('{}', {
  status: 200,
  headers: { 'Content-Type': 'application/json' }
});
```

After making changes:
```bash
# Build and deploy
./deploy/deploy.sh

# Monitor serial output while testing
stty -F /dev/ttyUSB0 115200 raw -echo && timeout 30 cat /dev/ttyUSB0
```

### 2. Temporarily Disable ESP8266 Workaround

To test responses, temporarily change nginx config:
```nginx
# In nginx.conf, comment out the workaround
map $remote_addr $is_esp8266 {
    default 0;
    # 192.168.1.100 1;  # Commented out for testing
}
```

Then reload nginx on server:
```bash
./deploy/ssh.sh "docker compose restart nginx"
```

**REMEMBER TO RE-ENABLE AFTER TESTING!**

### 3. Check Which Device is Connected via Serial

Look for IP address in serial output:
```bash
timeout 8 cat /dev/ttyUSB0 > /tmp/esp-check.txt || true
grep "IP address:" /tmp/esp-check.txt
```

### 4. View Live Nginx Logs

```bash
./deploy/ssh.sh "docker compose logs -f nginx --tail=50"
```

Look for requests from 192.168.1.102, 192.168.1.101, or 192.168.1.100.

### 5. Search for Firmware Source

Now that we have the version string, search:
```bash
# GitHub
https://github.com/search?q=%22Weather+CLK+V3.2%22

# Gitee (Chinese GitHub)
https://gitee.com/search?q=Weather+CLK

# Bilibili (Chinese maker community)
https://www.bilibili.com/
Search: "天气时钟 V3.2" or "ESP8266 天气时钟"
```

---

## Reverse Engineering Strategy

### Phase 1: Serial Analysis (✅ COMPLETE)
- ✅ Capture serial output during crash
- ✅ Identify exact error message
- ✅ Confirm root cause (memory allocation)

### Phase 2: Response Testing (⬜ IN PROGRESS)
Test different responses while monitoring serial:
1. Empty body (0 bytes)
2. Minimal valid JSON
3. Small QWeather response
4. Malformed JSON

Goal: Find if any response works or all fail due to memory.

### Phase 3: Firmware Analysis (⬜ NEXT)
- Search for "Weather CLK V3.2" source code
- Analyze memory allocation patterns
- Identify buffer sizes and limits

### Phase 4: Fix Implementation (⬜ FUTURE)
Options:
1. Patch firmware (reduce buffer size, fix error handling)
2. Replace with ESPHome/Tasmota
3. Keep workaround (stable but non-functional)

---

## Technical Details

### ESP8266 Memory Layout
- **Total RAM**: ~80KB
- **Available after WiFi**: ~36KB
- **After boot**: 41960 bytes free (per serial output)
- **After HTTP client**: Limited heap available

### Firmware Error Pattern
```cpp
// Reconstructed from serial debug output
String payload = https.getString();  // "{"code":"200"}"
Serial.printf("After fetch, buffer size=%d\n", payload.length());
Serial.print(payload);

DynamicJsonDocument doc(2048);  // ← ALLOCATION FAILS HERE
DeserializationError error = deserializeJson(doc, payload);

if (error || doc.isNull()) {
  Serial.println("ERROR: memory");
  abort();  // ← CRASH
}
```

**The bug**: Firmware allocates 2KB buffer when only 256 bytes needed.

### Stack Trace Addresses
Key function addresses from crash (need `.elf` to decode):
- `402134a4`, `4021f90e`, `402145f0`: JSON/string handling
- `40259fd7`, `4025a026`: Network/HTTP functions
- `4022635c`, `40212304`: Display/main loop

---

## Gotchas / Common Mistakes

### ❌ Don't Do This
```bash
# HANGS - no timeout
cat /dev/ttyUSB0

# HANGS - output too large
timeout 30 cat /dev/ttyUSB0 | cat

# WRONG - uses grep command instead of Grep tool
bash -c "grep -r 'pattern' ."
```

### ✅ Do This Instead
```bash
# Always use timeout
timeout 8 cat /dev/ttyUSB0 > /tmp/output.txt || true

# Read file with head/tail
head -100 /tmp/output.txt

# Use Grep tool for code search (in Claude)
# (Use the Grep tool, not bash grep)
```

---

## Environment Variables

### Local Dev Container
```bash
VITE_PORT=5173              # React dev server
VITE_API_URL=/              # API proxy path
```

### Deployment (.env)
```bash
DEPLOY_TARGET=user@192.168.1.200
DEPLOY_DIR=mock-weather-api
DEPLOY_PORT=8000
APP_NAME=mock-weather-api
```

### Remote Server
```bash
# On 192.168.1.200
cd ~/mock-weather-api
docker compose ps  # Check running services
docker compose logs nginx  # View nginx logs
```

---

## Emergency Commands

### If Devices Keep Crashing
```bash
# Re-enable HTTP 503 workaround in nginx.conf
# Set all devices to return 1 in $is_esp8266 map

# Reload nginx
./deploy/ssh.sh "docker compose restart nginx"
```

### If SSH Fails
```bash
# Check connection
ping 192.168.1.200

# Test SSH manually
ssh user@192.168.1.200

# Check SSH key
ls -la ~/.ssh/id_rsa
```

### If Serial Device Disconnects
```powershell
# Windows PowerShell as Admin
usbipd list
usbipd detach --busid X-X
usbipd attach --wsl --busid X-X

# WSL (outside container)
wsl sudo modprobe ftdi_sio usbserial
```

---

## Next Steps Checklist

- [ ] Test empty body response (Device 190)
- [ ] Compare all three devices with serial output
- [ ] Search for "Weather CLK V3.2" firmware source
- [ ] Document memory usage patterns
- [ ] Test minimal valid QWeather response
- [ ] Create firmware fix if source is found
- [ ] Consider ESPHome replacement option

---

## Quick Recovery Commands

```bash
# Check serial device
ls -la /dev/ttyUSB0 && chmod 666 /dev/ttyUSB0

# Quick serial capture
stty -F /dev/ttyUSB0 115200 raw -echo && timeout 8 cat /dev/ttyUSB0 > /tmp/esp.txt || true && head -50 /tmp/esp.txt

# SSH to server
./deploy/ssh.sh

# Check services
./deploy/ssh.sh "docker compose ps"

# View logs
./deploy/logs.sh -f

# Deploy changes
./deploy/deploy.sh
```

---

## Session History

### 2026-01-15
- ✅ Established serial debug access
- ✅ Captured full crash cycle from Device 3 (192.168.1.100)
- ✅ Identified root cause: Memory allocation failure
- ✅ Documented deployment infrastructure
- ✅ Created session recovery guide

---

## References

- Home Lab Deploy: [deploy/CLAUDE.md](../deploy/CLAUDE.md)
- Deployment Guide: [deploy/docs/deployment-guide.md](../deploy/docs/deployment-guide.md)
- ESP8266 Arduino Core: https://github.com/esp8266/Arduino
- ArduinoJson Memory Guide: https://arduinojson.org/v6/assistant/
