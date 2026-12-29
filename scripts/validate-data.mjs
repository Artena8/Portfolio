// Contrôles des données avant le build : le build échoue plutôt que de publier une erreur.
import { existsSync, readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const projects = read("app/data/projects.json");
const site = read("app/data/site.json");
const certifications = read("app/data/certifications.json");

const errors = [];
const PROFILES = ["po", "ba", "pmo"];

// Slugs uniques
const slugs = new Map();
for (const p of projects) {
  if (slugs.has(p.slug)) errors.push(`Slug en double : "${p.slug}"`);
  slugs.set(p.slug, p);
}

// Top 3 : 3 projets max, existants, publiés, sans doublon
for (const profile of PROFILES) {
  const list = site.top3?.[profile] ?? [];
  if (list.length > 3) errors.push(`top3.${profile} : ${list.length} projets (3 maximum)`);
  if (new Set(list).size !== list.length) errors.push(`top3.${profile} : projet en double`);
  for (const slug of list) {
    const p = slugs.get(slug);
    if (!p) errors.push(`top3.${profile} : le projet "${slug}" n'existe pas`);
    else if (!p.published) errors.push(`top3.${profile} : le projet "${slug}" n'est pas publié`);
  }
}

// CV : chaque PDF déclaré doit exister (lien cassé dans l'ancien site)
for (const [profile, file] of Object.entries(site.cv ?? {})) {
  if (!existsSync(`public/${file}`)) errors.push(`cv.${profile} : public/${file} introuvable`);
}

// Compétences : 6 blocs, un niveau entier 1-4 par ligne, ids uniques
const skills = read("app/data/skills.json");
const softSkills = read("app/data/softskills.json");
if (skills.length !== 6) errors.push(`skills : ${skills.length} blocs (6 attendus)`);
const skillIds = new Set();
const missingLevels = [];
for (const block of skills) {
  for (const s of block.items) {
    if (skillIds.has(s.id)) errors.push(`skills : id en double "${s.id}"`);
    skillIds.add(s.id);
    if (s.level === undefined) missingLevels.push(s.id);
    else if (![1, 2, 3, 4].includes(s.level)) errors.push(`skills.${s.id} : niveau ${s.level} (entier de 1 à 4)`);
  }
}
// Compétences mobilisées par les projets : ids existants dans skills.json ; logos présents
for (const pr of projects) {
  for (const id of pr.skills ?? []) if (!skillIds.has(id)) errors.push(`projects.${pr.slug} : compétence "${id}" absente de skills.json`);
  if (pr.image && !existsSync(`public/${pr.image.src}`)) errors.push(`projects.${pr.slug} : image public/${pr.image.src} introuvable`);
}

// Retirés volontairement : ne jamais les réintroduire (Power BI et NoSQL réintégrés le 21/12/2026, Kanban et MS Project le 29/12/2026)
const RETIRES = /Illustrator|SVGator|Clip Studio|MongoDB/i;
if (RETIRES.test(JSON.stringify(skills))) errors.push("skills : compétence retirée volontairement réintroduite");
// Soft skills : aucune qualité sans preuve, pas de « Pédagogue »
for (const s of softSkills) {
  if (!s.proof?.fr) errors.push(`softskills.${s.id} : qualité sans preuve`);
  if (/pédagogue/i.test(s.title?.fr ?? "")) errors.push("softskills : « Pédagogue » exclu");
}

// « C2 » jamais seul : toujours avec la précision compréhension orale et écrite
const C2 = /\bC2\b/;
const PRECISION = /compréhension (orale et écrite|écrite et orale)|listening/i;
function walk(value, path) {
  if (typeof value === "string") {
    if (C2.test(value) && !PRECISION.test(value)) errors.push(`${path} : « C2 » sans « compréhension orale et écrite »`);
    // Élision : « d'Hélèna », jamais « de Hélèna »
    if (/\bde Hélèna\b/.test(value)) errors.push(`${path} : « de Hélèna » → « d'Hélèna »`);
    // Ni tiret long ni point médian (choix d'Hélèna)
    if (/[—·]/.test(value)) errors.push(`${path} : tiret long « — » ou point « · » interdit`);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
  }
}
walk(projects, "projects");
walk(certifications, "certifications");
walk(site, "site");
walk(read("app/data/timeline.json"), "timeline");
walk(skills, "skills");
walk(softSkills, "softskills");
walk(read("app/i18n/fr.json"), "i18n.fr");
walk(read("app/i18n/en.json"), "i18n.en");

if (errors.length) {
  console.error(`✗ ${errors.length} erreur(s) dans les données :`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("✓ Données valides");
if (missingLevels.length) console.log(`⚠ Niveau à fournir (affiché sans étoiles) : ${missingLevels.join(", ")}`);
