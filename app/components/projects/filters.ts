import { projects, site, skills } from "~/data";
import type { ProfileId, Project } from "~/data/types";
import { parseProfile } from "~/profile";

/** Cadre du projet (fusion période + type). */
export type Frame = "utt" | "but" | "perso";
export const FRAMES: Frame[] = ["utt", "but", "perso"];
export const frameOf = (p: Project): Frame => (p.period === "perso" ? "perso" : p.period.startsWith("BUT") ? "but" : "utt");

export type Sort = "recent" | "oldest" | "key";

export type FilterState = {
  profile: ProfileId | null;
  competences: string[];
  tools: string[];
  frames: Frame[];
  sort: Sort;
};

/** Sections à cases à cocher : « ou » à l'intérieur, « et » entre elles. */
export type Section = "competence" | "outil" | "cadre";

/** Blocs de compétences « métier » visibles ; les autres sont regroupés sous « Compétences techniques ». */
const BUSINESS_BLOCKS = new Set(["pilotage", "donnees", "ux"]);

/** Compétences mobilisées par au moins un projet, rangées par bloc (ordre de la section Compétences). */
export const SKILL_GROUPS = skills
  .map((block) => ({ block, items: block.items.filter((s) => projects.some((p) => p.skills?.includes(s.id))) }))
  .filter((g) => g.items.length > 0)
  .map((g) => ({ ...g, technical: !BUSINESS_BLOCKS.has(g.block.id) }));

const SKILL_IDS = SKILL_GROUPS.flatMap((g) => g.items.map((s) => s.id));

/**
 * Mots déjà couverts par une compétence (libellé, libellé court, technos entre parenthèses).
 * Un outil qui y figure (Python, SQL, Jira, Figma, Docker…) n'est pas proposé une 2e fois dans « Outils ».
 */
const SKILL_WORDS = new Set(
  skills
    .flatMap((b) => b.items)
    .flatMap((s) => [s.label.fr, s.short?.fr ?? "", s.details ?? ""])
    .flatMap((text) => text.replaceAll("**", "").split(/[,()/]+/))
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean),
);

/** Outils cités par les projets et absents des compétences, du plus fréquent au plus rare. */
export const TOOLS = [...new Set(projects.flatMap((p) => p.tools ?? []))].filter((tool) => !SKILL_WORDS.has(tool.toLowerCase())).sort(
  (a, b) => projects.filter((p) => p.tools?.includes(b)).length - projects.filter((p) => p.tools?.includes(a)).length || a.localeCompare(b, "fr"),
);

function readList<T extends string>(params: URLSearchParams, key: string, allowed: readonly T[]): T[] {
  return (params.get(key)?.split(",") ?? []).filter((v): v is T => (allowed as readonly string[]).includes(v));
}

/** État des filtres lu dans l'URL (?profil=ba&competence=a,b&outil=Jira&cadre=utt&tri=oldest). */
export function readState(params: URLSearchParams): FilterState {
  const sort = params.get("tri");
  return {
    profile: parseProfile(params.get("profil")),
    competences: readList(params, "competence", SKILL_IDS),
    tools: readList(params, "outil", TOOLS),
    frames: readList(params, "cadre", FRAMES),
    sort: sort === "oldest" || sort === "key" ? sort : "recent",
  };
}

const inSection = (p: Project, section: Section, values: string[]) => {
  if (!values.length) return true;
  if (section === "competence") return values.some((v) => p.skills?.includes(v));
  if (section === "outil") return values.some((v) => p.tools?.includes(v));
  return values.includes(frameOf(p));
};

const sectionValues = (s: FilterState, section: Section): string[] =>
  section === "competence" ? s.competences : section === "outil" ? s.tools : s.frames;

/** Le projet passe-t-il les filtres ? (option : ignorer une section, pour les compteurs) */
export function matches(p: Project, s: FilterState, ignore?: Section): boolean {
  if (s.profile && !p.profiles.includes(s.profile)) return false;
  return (["competence", "outil", "cadre"] as Section[]).every((sec) => sec === ignore || inSection(p, sec, sectionValues(s, sec)));
}

/** Nombre de projets si l'on coche cette option (en gardant les filtres des autres sections). */
export function countFor(s: FilterState, section: Section, value: string): number {
  return projects.filter((p) => matches(p, s, section) && inSection(p, section, [value])).length;
}

/** Projets filtrés et triés. */
export function results(s: FilterState): Project[] {
  const list = projects.filter((p) => matches(p, s)); // déjà du plus récent au plus ancien
  if (s.sort === "oldest") return [...list].reverse();
  if (s.sort === "key" && s.profile) {
    const keys = site.top3[s.profile];
    const rank = (p: Project) => (keys.includes(p.slug) ? keys.indexOf(p.slug) : keys.length);
    return [...list].sort((a, b) => rank(a) - rank(b));
  }
  return list;
}

/** Nombre de filtres actifs (profil compris). */
export const activeCount = (s: FilterState) => (s.profile ? 1 : 0) + s.competences.length + s.tools.length + s.frames.length;
