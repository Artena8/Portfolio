import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/Portfolio/",
  plugins: [tailwindcss(), reactRouter()],
  // Alias « ~/ » -> app/ (le même que dans tsconfig.json), pour le build ET le serveur de dev
  resolve: { alias: { "~": fileURLToPath(new URL("./app", import.meta.url)) } },
  server: {
    // Par défaut, le serveur de dev n'écoute QUE sur ta machine (cf. alertes Vite).
    // Dans Docker, compose.yaml passe --host 0.0.0.0 mais ne publie le port que sur 127.0.0.1.
    host: "localhost",
    watch: { usePolling: process.env.VITE_USE_POLLING === "true" },
  },
});
