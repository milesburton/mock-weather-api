#!/bin/bash
# Sanitize sensitive information from artifacts before pushing to GitHub
# This script replaces private IPs, WiFi SSIDs, usernames, and other sensitive data
#
# Usage: Run from repository root:
#   bash scripts/sanitize-artifacts.sh

set -e

echo "🔒 Sanitizing artifacts for public release..."

# Define replacements
declare -A replacements=(
    # Private IP addresses
    ["192.168.1.190"]="192.168.1.100"
    ["192.168.1.199"]="192.168.1.101"
    ["192.168.1.130"]="192.168.1.102"
    ["192.168.1.245"]="192.168.1.200"

    # WiFi SSID
    ["AgileView"]="HomeNetwork"

    # Username in deployment
    ["miles@192.168.1.200"]="user@192.168.1.200"
    ["miles@"]="user@"

    # Test API key (appears to be fake but sanitize anyway)
    ["c8381f8c82b764e72ba88a229fc09eb2"]="YOUR_API_KEY_HERE"
)

# Backup original files
BACKUP_DIR="/tmp/artifacts-backup-$(date +%Y%m%d-%H%M%S)"
echo "📦 Creating backup at: $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"
cp -r artifacts "$BACKUP_DIR/"

# Function to sanitize a file
sanitize_file() {
    local file=$1
    local temp_file="${file}.tmp"

    # Skip binary files (.bin files)
    if [[ "$file" == *.bin ]]; then
        return
    fi

    cp "$file" "$temp_file"

    for search in "${!replacements[@]}"; do
        replace="${replacements[$search]}"
        sed -i "s|${search}|${replace}|g" "$temp_file"
    done

    # Only replace if changes were made
    if ! cmp -s "$file" "$temp_file"; then
        mv "$temp_file" "$file"
        echo "  ✓ Sanitized: $file"
    else
        rm "$temp_file"
    fi
}

# Process all text files in artifacts/
echo ""
echo "🔍 Processing files..."
file_count=0

while IFS= read -r -d '' file; do
    sanitize_file "$file"
    ((file_count++))
done < <(find artifacts -type f \( -name "*.md" -o -name "*.txt" -o -name "*.sh" -o -name "*.json" \) -print0)

# Sanitize .env file if it exists (though it should be gitignored)
if [ -f .env ]; then
    echo ""
    echo "⚠️  Warning: .env file found (should be gitignored)"
    echo "   Creating sanitized .env.example instead"
    cp .env .env.example
    sanitize_file .env.example
fi

echo ""
echo "✅ Sanitization complete!"
echo "   Files processed: $file_count"
echo "   Backup location: $BACKUP_DIR"
echo ""
echo "🔍 Verification - searching for remaining sensitive data..."

# Verify no sensitive data remains
sensitive_found=false

# Check for remaining private IPs (except the new placeholders)
if grep -r "192\.168\.1\.\(190\|199\|130\|245\)" artifacts/ 2>/dev/null | grep -v ".bin" | grep -v "Binary"; then
    echo "❌ Found unsanitized private IPs!"
    sensitive_found=true
fi

# Check for WiFi SSID
if grep -r "AgileView" artifacts/ 2>/dev/null | grep -v ".bin" | grep -v "Binary"; then
    echo "❌ Found WiFi SSID 'AgileView'!"
    sensitive_found=true
fi

# Check for username
if grep -r "miles@" artifacts/ 2>/dev/null | grep -v ".bin" | grep -v "Binary"; then
    echo "❌ Found username 'miles'!"
    sensitive_found=true
fi

# Check for test API key
if grep -r "c8381f8c82b764e72ba88a229fc09eb2" artifacts/ 2>/dev/null | grep -v ".bin" | grep -v "Binary"; then
    echo "❌ Found test API key!"
    sensitive_found=true
fi

echo ""
if [ "$sensitive_found" = false ]; then
    echo "✅ No sensitive data detected in text files!"
    echo ""
    echo "📝 Note: The firmware binary (artifacts/firmware/*.bin) contains"
    echo "   embedded strings with original values, but this is expected -"
    echo "   the binary is meant to be shared for analysis purposes."
    echo ""
    echo "✅ Safe to commit and push to GitHub!"
else
    echo "❌ STOP! Sensitive data still present. Review above output."
    echo "   Backup is available at: $BACKUP_DIR"
    exit 1
fi
