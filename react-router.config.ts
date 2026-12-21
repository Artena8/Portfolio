import { readFileSync } from "node:fs";
import type { Config } from "@react-router/dev/config";

const projects = JSON.parse(readFileSync("./app/data/projects.json", "utf8")) as {
  slug: string;
  published: boolean;
}[];

export default {
  // Pas de serveur : GitHub Pages ne sert que des fichiers statiques.
  ssr: false,
  // Le repo s'appelle "Portfolio" -> https://artena8.github.io/Portfolio/
  basename: "/Portfolio/",
  // Un vrai fichier HTML par page (lisible par les bots/ATS), y compris chaque étude de cas.
  async prerender({ getStaticPaths }) {
    return [...getStaticPaths(), ...projects.filter((p) => p.published).map((p) => `/projets/${p.slug}`)];
  },
} satisfies Config;
