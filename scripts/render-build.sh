#!/usr/bin/env bash
set -e

echo "📦 Installing Node.js dependencies..."
npm install -g pnpm
pnpm install

echo "🌐 Installing Playwright Chromium browser..."
pnpm exec playwright install --with-deps chromium

echo "🔨 Building application..."
pnpm run build

echo "✅ Build completed successfully!"
