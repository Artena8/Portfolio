// Serveur statique qui reproduit GitHub Pages pour les tests :
// build/site servi sous /Portfolio/, dossier → index.html, page inconnue → 404.html (statut 404).
// (vite preview, avec le plugin React Router, renvoyait la coquille vide du fallback SPA sur toutes les pages.)
// Usage : node scripts/serve-static.mjs [port]
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const ROOT = "build/site";
const BASE = "/Portfolio";
const PORT = Number(process.argv[2] ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".pdf": "application/pdf",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json",
};

createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  if (url === BASE) return res.writeHead(301, { location: `${BASE}/` }).end();
  if (!url.startsWith(`${BASE}/`)) return res.writeHead(404).end();
  let file = normalize(join(ROOT, url.slice(BASE.length)));
  if (!file.startsWith(normalize(ROOT))) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = existsSync(file) && statSync(file).isFile();
  const target = found ? file : join(ROOT, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": TYPES[extname(target)] ?? "application/octet-stream" });
  createReadStream(target).pipe(res);
}).listen(PORT, "127.0.0.1", () => console.log(`Serveur statique : http://127.0.0.1:${PORT}${BASE}/`));
