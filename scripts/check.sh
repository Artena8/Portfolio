#!/usr/bin/env bash
# Vérifications communes : lancées par la CI GitHub ET par `docker compose run --rm check`.
set -euo pipefail

PORT=4173
BASE="/Portfolio"
ORIGIN="http://127.0.0.1:${PORT}"

step() { printf '\n\033[1;35m▶ %s\033[0m\n' "$1"; }

step "Failles de sécurité des dépendances (npm audit)"
npm audit --audit-level=moderate

step "Types TypeScript"
npm run typecheck

step "Build + pré-rendu"
npm run build
bash scripts/assemble-site.sh

step "Lisible sans JavaScript (ce que voient les bots RH)"
grep -q "Hélèna Chevalier" build/site/index.html \
  || { echo "✗ build/site/index.html ne contient pas le contenu pré-rendu"; exit 1; }
echo "✓ le HTML statique contient bien le contenu"
grep -q "<loc>https://artena8.github.io/Portfolio/projets/chillzone/</loc>" build/site/sitemap.xml \
  && ! grep -q "mentions-legales" build/site/sitemap.xml \
  && grep -q "Sitemap: https://artena8.github.io/Portfolio/sitemap.xml" build/site/robots.txt \
  || { echo "✗ sitemap.xml / robots.txt incorrects"; exit 1; }
echo "✓ sitemap.xml (sans les pages noindex) et robots.txt"

# Toutes les pages pré-rendues -> testées automatiquement (y compris les futurs projets).
mapfile -t URLS < <(
  cd build/site && find . -name index.html | sort \
    | sed -e 's#^\./##' -e 's#index\.html$##' -e "s#^#${ORIGIN}${BASE}/#"
)
printf 'Pages testées :\n'; printf '  %s\n' "${URLS[@]}"

step "Serveur statique (comme GitHub Pages : build/site sous ${BASE}/)"
node scripts/serve-static.mjs "$PORT" &
PREVIEW_PID=$!
trap 'kill "$PREVIEW_PID" 2>/dev/null || true' EXIT
for _ in $(seq 1 30); do
  node -e "fetch('${ORIGIN}${BASE}/').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))" && break
  sleep 1
done
# Garde-fou : le serveur doit renvoyer la page pré-rendue (pas la coquille vide du fallback SPA)
node -e "fetch('${ORIGIN}${BASE}/projets/chillzone/').then(r=>r.text()).then(h=>process.exit(h.includes('197 tickets Jira') ? 0 : 1))" \
  || { echo "✗ le serveur de test ne renvoie pas la page pré-rendue"; exit 1; }
echo "✓ pages pré-rendues servies telles quelles (comme sur GitHub Pages)"

# Outils lancés via npx en version figée : ils ne sont pas dans package.json,
# donc ils n'ajoutent pas de dépendances (ni d'alertes Dependabot) au site.
step "Accessibilité WCAG 2.2 AA (pa11y-ci : axe + HTML_CodeSniffer)"
# pa11y-ci ignore les URL en ligne de commande : on les injecte dans une config générée.
node -e '
const cfg = require("./.pa11yci.json");
cfg.urls = process.argv.slice(1);
require("fs").writeFileSync("build/pa11yci.json", JSON.stringify(cfg));
' "${URLS[@]}"
npx --yes pa11y-ci@5.0.0 --config build/pa11yci.json

step "Comportement dans un vrai navigateur (profil, frappe, liens)"
# puppeteer-core installé à part, hors package.json (comme pa11y et Lighthouse).
E2E_DIR="$(mktemp -d)"
cp scripts/e2e-profile.mjs "$E2E_DIR/"
(cd "$E2E_DIR" && npm init -y >/dev/null && npm install --silent --no-audit --no-fund puppeteer-core@24 >/dev/null)
node "$E2E_DIR/e2e-profile.mjs" "${ORIGIN}${BASE}"

step "Lighthouse (accessibilité, SEO, bonnes pratiques, performance)"
LHCI_ARGS=()
for u in "${URLS[@]}"; do LHCI_ARGS+=("--collect.url=${u}"); done
npx --yes @lhci/cli@0.18.0 autorun "${LHCI_ARGS[@]}"

printf '\n\033[1;32m✓ Toutes les vérifications sont passées\033[0m\n'
