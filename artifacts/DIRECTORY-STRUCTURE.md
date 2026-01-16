# Investigation Artifacts - Directory Structure

This document provides a complete map of all investigation artifacts and documentation.

---

## 📁 Repository Structure

```
home-weather-map/
├── README.md                           # Main API README with ESP8266 section
│
├── artifacts/                          # ⭐ ESP8266 Investigation (ALL investigation files here)
│   ├── README.md                       # Main investigation guide (⭐ START HERE)
│   ├── SEARCHABLE-INDEX.md             # All error messages, device IDs, search terms
│   ├── QUICK-REFERENCE.md              # 1-page cheat sheet
│   ├── DIRECTORY-STRUCTURE.md          # This file
│   ├── FIRMWARE-README.md              # Firmware quick reference
│   │
│   ├── firmware/                       # Extracted firmware and tools
│   │   ├── esp8266-firmware-backup.bin # 1MB firmware (MD5: 81cdbb6648a330fa36459397826df653)
│   │   ├── firmware-strings.txt        # 8,489 extracted strings
│   │   └── dump-firmware-chunked.sh    # Working firmware dump script ⭐
│   │
│   ├── infrastructure/                 # nginx/Docker used during investigation
│   │   ├── README.md                   # Infrastructure docs
│   │   ├── nginx.conf                  # Device-specific routing config
│   │   ├── docker-compose.nginx.yml    # Nginx SSL proxy setup
│   │   └── setup-nginx-ssl.sh          # SSL deployment script
│   │
│   ├── analysis/                       # Key analysis documents
│   │   ├── FIRMWARE-ANALYSIS.md        # Complete firmware analysis ⭐⭐⭐
│   │   ├── MISSION-ACCOMPLISHED.md     # Investigation summary
│   │   └── WHY-THIS-BUG-EXISTS.md      # Root cause explanation
│   │
│   ├── docs/                           # Complete investigation documentation
│   │   ├── ESP8266-FIRMWARE-BUG.md     # Original bug investigation
│   │   ├── CRASH-ANALYSIS-DEVICE-190.md# Serial debug analysis
│   │   ├── FIRMWARE-ANALYSIS.md        # (Duplicate for reference)
│   │   ├── FIRMWARE-DUMP-FAILURE.md    # Failed attempts (outdated)
│   │   ├── FIRMWARE-DUMP-GUIDE.md      # How to dump firmware
│   │   ├── FIRMWARE-SEARCH-RESULTS.md  # GitHub/web searches
│   │   ├── INVESTIGATION-COMPLETE.md   # Pre-dump summary
│   │   ├── MISSION-ACCOMPLISHED.md     # (Duplicate for reference)
│   │   ├── SESSION-RECOVERY-GUIDE.md   # Session context
│   │   ├── SERIAL-DEBUG-SESSION.md     # Serial debugging notes
│   │   ├── TEST-RESULTS-2BYTE-JSON.md  # 2 bytes test (crash)
│   │   ├── TEST-RESULTS-EMPTY-BODY.md  # 0 bytes test (success)
│   │   ├── TEST-RESULTS-SUMMARY.md     # All test results
│   │   └── WHY-THIS-BUG-EXISTS.md      # (Duplicate for reference)
│   │
│   └── serial-logs/                    # (Empty - logs in docs/)
│
├── src/                                # API server source code
│   └── server/
│       └── api/
│           └── weather.ts              # Empty body workaround implemented
│
├── .appcontainer/                      # Docker infrastructure for API
│   ├── Dockerfile                      # API container build
│   └── docker-compose.yml              # Development setup
│
├── scripts/                            # Utility scripts
│   └── sanitize-artifacts.sh           # Remove sensitive data before commit
│
└── deploy/                             # Home lab deployment (submodule)
```

---

## 🎯 Quick Navigation

### For Device Owners (Just Want It Fixed)
1. **[README.md](README.md)** - Quick fix in 5 minutes ⭐
2. **[SEARCHABLE-INDEX.md](SEARCHABLE-INDEX.md)** - Confirm your symptoms
3. **[QUICK-REFERENCE.md](QUICK-REFERENCE.md)** - 1-page cheat sheet

### For Technical Understanding
1. **[analysis/FIRMWARE-ANALYSIS.md](analysis/FIRMWARE-ANALYSIS.md)** - Deep dive ⭐⭐⭐
2. **[analysis/WHY-THIS-BUG-EXISTS.md](analysis/WHY-THIS-BUG-EXISTS.md)** - Context
3. **[docs/TEST-RESULTS-SUMMARY.md](docs/TEST-RESULTS-SUMMARY.md)** - Test data

### For Firmware Analysis
1. **[firmware/esp8266-firmware-backup.bin](firmware/esp8266-firmware-backup.bin)** - Binary
2. **[firmware/firmware-strings.txt](firmware/firmware-strings.txt)** - Strings
3. **[analysis/FIRMWARE-ANALYSIS.md](analysis/FIRMWARE-ANALYSIS.md)** - Analysis

### For Firmware Extraction
1. **[firmware/dump-firmware-chunked.sh](firmware/dump-firmware-chunked.sh)** - Script ⭐
2. **[docs/FIRMWARE-DUMP-GUIDE.md](docs/FIRMWARE-DUMP-GUIDE.md)** - Manual guide
3. **[FIRMWARE-README.md](FIRMWARE-README.md)** - Quick reference

---

## 📄 File Descriptions

### Priority 1: Essential Reading ⭐

| File | Size | Reading Time | Purpose |
|------|------|--------------|---------|
| **[README.md](README.md)** | 15 KB | 10 min | Main guide - START HERE |
| **[SEARCHABLE-INDEX.md](SEARCHABLE-INDEX.md)** | 16 KB | Browse | Find your error message |
| **[analysis/FIRMWARE-ANALYSIS.md](analysis/FIRMWARE-ANALYSIS.md)** | 12 KB | 20 min | Complete technical analysis |
| **[QUICK-REFERENCE.md](QUICK-REFERENCE.md)** | 5 KB | 2 min | 1-page cheat sheet |

### Priority 2: Context & Understanding

| File | Size | Reading Time | Purpose |
|------|------|--------------|---------|
| [analysis/MISSION-ACCOMPLISHED.md](analysis/MISSION-ACCOMPLISHED.md) | 14 KB | 15 min | Investigation summary |
| [analysis/WHY-THIS-BUG-EXISTS.md](analysis/WHY-THIS-BUG-EXISTS.md) | 10 KB | 10 min | Why it shipped |
| [docs/TEST-RESULTS-SUMMARY.md](docs/TEST-RESULTS-SUMMARY.md) | 9 KB | 10 min | All test results |

### Priority 3: Detailed Technical

| File | Size | Reading Time | Purpose |
|------|------|--------------|---------|
| [docs/CRASH-ANALYSIS-DEVICE-190.md](docs/CRASH-ANALYSIS-DEVICE-190.md) | 9 KB | 10 min | Serial output analysis |
| [docs/TEST-RESULTS-EMPTY-BODY.md](docs/TEST-RESULTS-EMPTY-BODY.md) | 8 KB | 5 min | 0-byte test details |
| [docs/TEST-RESULTS-2BYTE-JSON.md](docs/TEST-RESULTS-2BYTE-JSON.md) | 7 KB | 5 min | 2-byte test details |
| [docs/ESP8266-FIRMWARE-BUG.md](docs/ESP8266-FIRMWARE-BUG.md) | 19 KB | 15 min | Original investigation |

### Priority 4: Firmware Tools

| File | Size | Type | Purpose |
|------|------|------|---------|
| [firmware/esp8266-firmware-backup.bin](firmware/esp8266-firmware-backup.bin) | 1.0 MB | Binary | Complete firmware |
| [firmware/firmware-strings.txt](firmware/firmware-strings.txt) | 73 KB | Text | Extracted strings |
| [firmware/dump-firmware-chunked.sh](firmware/dump-firmware-chunked.sh) | 2 KB | Bash | Dump script |

### Priority 5: Reference & Guides

| File | Size | Reading Time | Purpose |
|------|------|--------------|---------|
| [FIRMWARE-README.md](FIRMWARE-README.md) | 5 KB | 5 min | Firmware quick reference |
| [docs/FIRMWARE-DUMP-GUIDE.md](docs/FIRMWARE-DUMP-GUIDE.md) | 9 KB | 10 min | Manual dump instructions |
| [docs/SESSION-RECOVERY-GUIDE.md](docs/SESSION-RECOVERY-GUIDE.md) | 11 KB | 10 min | Session context |

---

## 🔍 Finding What You Need

### By Symptom

**"My device keeps crashing/rebooting"**
→ [README.md](README.md) → Quick Start section

**"I see error messages on serial output"**
→ [SEARCHABLE-INDEX.md](SEARCHABLE-INDEX.md) → Find your error

**"I want to understand what's happening"**
→ [analysis/FIRMWARE-ANALYSIS.md](analysis/FIRMWARE-ANALYSIS.md) → HTTP Request Flow

**"Why does this bug exist?"**
→ [analysis/WHY-THIS-BUG-EXISTS.md](analysis/WHY-THIS-BUG-EXISTS.md)

### By Task

**Extract firmware from my device**
→ [firmware/dump-firmware-chunked.sh](firmware/dump-firmware-chunked.sh)

**Analyze firmware binary**
→ [firmware/firmware-strings.txt](firmware/firmware-strings.txt)

**Implement the fix**
→ [../src/server/api/weather.ts](../src/server/api/weather.ts) lines 19-34

**Flash alternative firmware**
→ [README.md](README.md) → Option 2: Flash ESPHome

---

## 📊 Statistics

### Documentation Volume
- **Total files**: 25 (4 top-level + 3 firmware + 3 analysis + 14 docs + 1 serial-logs)
- **Total size**: ~150 KB documentation + 1 MB firmware
- **Total words**: ~30,000 words of documentation
- **Reading time**: ~3-4 hours for complete understanding

### Investigation Timeline
- **Date**: 2026-01-15
- **Duration**: ~12-16 hours
- **Firmware dump attempts**: 8 (7 failed, 1 success)
- **Tests performed**: 6 response sizes
- **Serial captures**: 8+ sessions

### Coverage
- ✅ **100%** error strings found in firmware
- ✅ **100%** behavioral observations confirmed
- ✅ **100%** firmware extracted (1MB complete)
- ✅ **95%** test coverage on workaround

---

## 🎓 Learning Path

### Quick Fix (5-10 minutes)
1. [README.md](README.md) - Quick Start section
2. [QUICK-REFERENCE.md](QUICK-REFERENCE.md) - Implementation examples
3. Test device stability

### Understanding (30-45 minutes)
1. [SEARCHABLE-INDEX.md](SEARCHABLE-INDEX.md) - Confirm symptoms
2. [analysis/WHY-THIS-BUG-EXISTS.md](analysis/WHY-THIS-BUG-EXISTS.md) - Context
3. [analysis/FIRMWARE-ANALYSIS.md](analysis/FIRMWARE-ANALYSIS.md) - Technical details

### Deep Dive (2-3 hours)
1. [analysis/MISSION-ACCOMPLISHED.md](analysis/MISSION-ACCOMPLISHED.md) - Complete investigation
2. [docs/TEST-RESULTS-SUMMARY.md](docs/TEST-RESULTS-SUMMARY.md) - All tests
3. [docs/CRASH-ANALYSIS-DEVICE-190.md](docs/CRASH-ANALYSIS-DEVICE-190.md) - Serial analysis
4. [firmware/firmware-strings.txt](firmware/firmware-strings.txt) - Raw data

### Firmware Analysis (4-6 hours)
1. Extract your own firmware using dump script
2. Analyze strings and compare
3. Study firmware architecture
4. Consider binary patching or rewrite

---

## 🛠️ Tool Requirements

### For Reading Documentation
- **Text editor** or web browser
- **Markdown viewer** (optional, for better formatting)

### For Implementing Fix
- **Text editor**
- **API server** (Node.js, Bun, Python, etc.)
- **5 minutes** of time

### For Firmware Extraction
- **esptool** (v5.1.0+)
- **USB-to-serial adapter** (FTDI recommended)
- **Physical access** to ESP8266 device
- **~8 minutes** of time

### For Firmware Analysis
- **strings** command (Linux/Mac/WSL)
- **hexdump** or hex editor
- **grep** for searching
- **Text editor** for viewing

---

## 📦 Artifact Preservation

### Essential files to preserve
1. `firmware/esp8266-firmware-backup.bin` (1MB) - **CRITICAL**
2. `firmware/firmware-strings.txt` (73KB)
3. `analysis/FIRMWARE-ANALYSIS.md` (12KB)
4. `README.md` (15KB)

**Total backup size**: ~1.1 MB

**Checksum for verification**:
```bash
md5sum firmware/esp8266-firmware-backup.bin
# Should output: 81cdbb6648a330fa36459397826df653
```

---

## ✅ Checklist for New Users

### First-Time Setup
- [ ] Read [README.md](README.md)
- [ ] Confirm your device symptoms in [SEARCHABLE-INDEX.md](SEARCHABLE-INDEX.md)
- [ ] Implement empty body workaround
- [ ] Test device stability
- [ ] Star this repository (helps others find it!)
- [ ] Open issue if search terms helped you find this

### If Extracting Firmware
- [ ] Install esptool
- [ ] Put device in bootloader mode (GPIO0 LOW)
- [ ] Run dump script
- [ ] Verify MD5 checksum
- [ ] Extract strings for analysis
- [ ] Compare with our findings

### If Contributing
- [ ] Test workaround on your device
- [ ] Document your hardware variant
- [ ] Share any new findings
- [ ] Improve searchability suggestions
- [ ] Submit PR with improvements

---

*Directory structure updated: 2026-01-15*
*All ESP8266 investigation files consolidated into artifacts/*
*Main repo now focused on API with investigation in dedicated folder*
