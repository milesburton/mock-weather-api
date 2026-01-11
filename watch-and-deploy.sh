#!/bin/bash

# Watch for file changes and auto-deploy
# Usage: bash watch-and-deploy.sh

echo "👀 Watching for changes... (Press Ctrl+C to stop)"
echo "📁 Monitoring: src/, Dockerfile, docker-compose.yml, package.json"
echo ""

# Function to deploy
deploy() {
    echo ""
    echo "🔄 Changes detected! Starting deployment..."
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    bash deploy-direct.sh
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "👀 Watching for changes..."
}

# Watch for changes using inotifywait (if available) or polling
if command -v inotifywait &> /dev/null; then
    # Use inotifywait for efficient file watching
    while true; do
        inotifywait -r -e modify,create,delete \
            --exclude '(node_modules|\.git|dist|\.bun|\.claude|\.devcontainer|\.appcontainer|\.env|coverage|version\.json)' \
            src/ Dockerfile docker-compose.yml package.json 2>/dev/null
        deploy
        sleep 2  # Debounce multiple rapid changes
    done
else
    # Fallback to polling with find
    echo "⚠️  inotifywait not found, using polling (slower)"
    last_modified=$(find src -type f \( -name "*.ts" -o -name "*.tsx" \) 2>/dev/null | xargs stat -c %Y 2>/dev/null | sort -n | tail -1)

    while true; do
        sleep 3
        current_modified=$(find src -type f \( -name "*.ts" -o -name "*.tsx" \) 2>/dev/null | xargs stat -c %Y 2>/dev/null | sort -n | tail -1)

        if [ "$current_modified" != "$last_modified" ]; then
            deploy
            last_modified=$current_modified
        fi
    done
fi
