import certificationsJson from "./certifications.json";
import projectsJson from "./projects.json";
import siteJson from "./site.json";
import skillsJson from "./skills.json";
import softSkillsJson from "./softskills.json";
import timelineJson from "./timeline.json";
import type { Certification, L, Period, Project, ProfileId, Site, SkillBlock, SoftSkill, TimelineEntry } from "./types";

export const site = siteJson as Site;
export const timeline = timelineJson as TimelineEntry[];
export const skills = skillsJson as SkillBlock[];
export const softSkills = softSkillsJson as SoftSkill[];
export const certifications = certificationsJson as Certification[];

/** Version française d'un texte simple ou bilingue (SEO, comparaisons). */
export const inFrench = (text: string | L) => (typeof text === "string" ? text : text.fr);

/** Année de référence d'une période (pour trier du plus récent au plus ancien). */
const PERIOD_YEAR: Record<Exclude<Period, "perso">, number> = {
  BUT1: 2023,
  BUT2: 2024,
  BUT3: 2025,
  UTT1: 2025.5,
  UTT2: 2026,
  UTT3: 2026.5,
};

function recency(p: Project): number {
  // Dates précises si connues (« 2024 – 2025 » → 2025), sinon l'année de la période
  const years = (p.dates?.fr.match(/\d{4}/g) ?? []).map(Number);
  if (years.length) return Math.max(...years) + (p.period === "perso" ? 0.1 : 0);
  return p.period === "perso" ? 0 : PERIOD_YEAR[p.period];
}

/** Projets publiés, du plus récent au plus ancien. */
export const projects = (projectsJson as Project[]).filter((p) => p.published).sort((a, b) => recency(b) - recency(a));

const bySlug = new Map(projects.map((p) => [p.slug, p]));

export function getProject(slug: string | undefined): Project | undefined {
  return slug ? bySlug.get(slug) : undefined;
}

/** Projet précédent / suivant dans l'ordre de la liste. */
export function getNeighbours(slug: string): { previous?: Project; next?: Project } {
  const i = projects.findIndex((p) => p.slug === slug);
  return { previous: i > 0 ? projects[i - 1] : undefined, next: i >= 0 ? projects[i + 1] : undefined };
}

/** Top 3 d'un profil, dans l'ordre choisi (scripts/validate-data.mjs garantit que chaque slug existe). */
export function getTop3(profile: ProfileId): Project[] {
  return site.top3[profile].map((slug) => bySlug.get(slug)).filter((p): p is Project => Boolean(p));
}

/** Libellé d'une compétence à partir de son id (skills.json). */
const skillById = new Map(skills.flatMap((b) => b.items.map((s) => [s.id, s] as const)));
export function getSkill(id: string) {
  return skillById.get(id);
}
