#!/bin/bash
PORT="/dev/ttyUSB0"
OUTPUT_DIR="/tmp/firmware-chunks"
CHUNK_SIZE=$((64 * 1024))
TOTAL_SIZE=$((1024 * 1024))
MAX_RETRIES=5

mkdir -p "$OUTPUT_DIR"
rm -f "$OUTPUT_DIR"/*.bin 2>/dev/null

echo "=== ESP8266 Chunked Firmware Dump ==="
echo "Chunk size: ${CHUNK_SIZE} bytes (64KB)"
echo "Max retries: ${MAX_RETRIES}"
echo ""

NUM_CHUNKS=$((TOTAL_SIZE / CHUNK_SIZE))

for ((chunk=0; chunk<NUM_CHUNKS; chunk++)); do
    offset=$((chunk * CHUNK_SIZE))
    offset_hex=$(printf "0x%08x" $offset)
    chunk_file="$OUTPUT_DIR/chunk_$(printf "%02d" $chunk).bin"

    echo "Chunk $((chunk + 1))/$NUM_CHUNKS at ${offset_hex}"

    retry=0
    success=0

    while [ $retry -lt $MAX_RETRIES ] && [ $success -eq 0 ]; do
        if [ $retry -gt 0 ]; then
            echo "  Retry $retry..."
            sleep 1
        fi

        timeout 120 esptool --port "$PORT" --baud 115200 read_flash "$offset_hex" "$CHUNK_SIZE" "$chunk_file" >/dev/null 2>&1

        if [ -f "$chunk_file" ]; then
            actual_size=$(stat -c%s "$chunk_file")
            if [ "$actual_size" -eq "$CHUNK_SIZE" ]; then
                echo "  ✓ Success ($actual_size bytes)"
                success=1
            else
                echo "  ✗ Wrong size: $actual_size"
                rm -f "$chunk_file"
                retry=$((retry + 1))
            fi
        else
            echo "  ✗ No file"
            retry=$((retry + 1))
        fi
    done

    if [ $success -eq 0 ]; then
        echo "  ✗✗✗ Failed - creating placeholder"
        dd if=/dev/zero bs=1 count="$CHUNK_SIZE" 2>/dev/null | tr '\000' '\377' > "$chunk_file"
    fi
done

cat "$OUTPUT_DIR"/chunk_*.bin > /tmp/esp8266-assembled.bin
ls -lh /tmp/esp8266-assembled.bin
