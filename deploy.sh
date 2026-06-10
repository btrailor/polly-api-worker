#!/bin/bash
# Deploy script for Polly API Worker
# Reads token from .cloudflare-token file

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Read token from file, stripping whitespace
TOKEN_FILE=".cloudflare-token"
if [ ! -f "$TOKEN_FILE" ]; then
    echo "Error: $TOKEN_FILE not found"
    echo "Create it with: echo 'your-token' > .cloudflare-token"
    exit 1
fi

TOKEN=$(cat "$TOKEN_FILE" | tr -d '\n' | tr -d ' ')

if [ ${#TOKEN} -lt 40 ]; then
    echo "Error: Token in $TOKEN_FILE appears invalid (length: ${#TOKEN})"
    exit 1
fi

export CLOUDFLARE_API_TOKEN="$TOKEN"

echo "Deploying with token: ${TOKEN:0:15}... (${#TOKEN} chars)"

# Run wrangler deploy
npx wrangler deploy "$@"
