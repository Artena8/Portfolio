#!/usr/bin/env bash
# Regénère public/og-image.png (1200 × 630) à partir de scripts/og-image.html.
# Usage : docker compose run --rm check bash scripts/make-og-image.sh
set -euo pipefail

"${CHROME_PATH:-chromium}" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --allow-file-access-from-files --window-size=1200,630 \
  --screenshot=/app/public/og-image.png "file:///app/scripts/og-image.html" 2>/dev/null

echo "✓ public/og-image.png ($(stat -c %s public/og-image.png) octets)"
