#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if command -v npm >/dev/null 2>&1; then
  echo "Installing frontend dependencies with npm..."
  npm install
else
  echo "Error: npm not found. Please install Node.js >= 18 (which includes npm)." >&2
  exit 1
fi

echo "Dependencies installed."

