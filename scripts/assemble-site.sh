#!/usr/bin/env bash
# Assemble build/site/ : exactement ce que GitHub Pages sert sous /Portfolio/.
#   - React Router pré-rend les pages dans build/client/Portfolio/ (basename)
#   - les assets et le contenu de public/ restent à la racine de build/client/
#   - build/client/index.html est le fallback SPA -> 404.html
set -euo pipefail

BASE_DIR="Portfolio"
SRC="build/client"
OUT="build/site"

rm -rf "$OUT"
mkdir -p "$OUT"

find "$SRC" -mindepth 1 -maxdepth 1 \
  ! -name "$BASE_DIR" ! -name index.html ! -name .vite \
  -exec cp -r {} "$OUT/" \;
cp -r "$SRC/$BASE_DIR/." "$OUT/"
cp "$SRC/index.html" "$OUT/404.html"

# sitemap.xml + robots.txt, générés à partir des pages réellement pré-rendues
SITE_URL="https://artena8.github.io/Portfolio"
TODAY="$(date -u +%Y-%m-%d)"
{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  (cd "$OUT" && find . -name index.html | sort) | while read -r page; do
    path="${page#./}"
    path="${path%index.html}"
    # Pages en noindex : pas dans le sitemap
    if grep -q 'name="robots" content="noindex"' "$OUT/$page"; then continue; fi
    echo "  <url><loc>${SITE_URL}/${path}</loc><lastmod>${TODAY}</lastmod></url>"
  done
  echo '</urlset>'
} > "$OUT/sitemap.xml"

printf 'User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' "$SITE_URL" > "$OUT/robots.txt"

echo "✓ $OUT assemblé ($(grep -c '<url>' "$OUT/sitemap.xml") pages dans le sitemap)"
