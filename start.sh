#!/usr/bin/env bash
set -e

# Change directory to the project root
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"

echo "=========================================="
echo " Starting Turfigo Sports Community App..."
echo "=========================================="

# Check if node_modules exists, install if missing
if [ ! -d "node_modules" ]; then
  echo "📦 Installing project dependencies..."
  if command -v pnpm &> /dev/null; then
    pnpm install
  else
    npm install --legacy-peer-deps
  fi
fi

echo "🚀 Launching Vite dev server on http://localhost:3000..."
npm run dev

