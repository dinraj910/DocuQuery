#!/bin/bash

# Build script for Render deployment
echo "Starting optimized build process..."

# Set memory limits
export NODE_OPTIONS="--max-old-space-size=1536"

# Install dependencies with npm ci for faster, reliable builds
echo "Installing dependencies..."
npm ci --only=production --silent

# Build the server only (no client needed for API)
echo "Building server..."
npx esbuild server/index.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outdir=dist \
  --minify \
  --tree-shaking \
  --log-level=warning

echo "Build completed successfully!"
