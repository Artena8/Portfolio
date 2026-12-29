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
  frames: Frame[];
  sort: Sort;
};

/** Sections à cases à cocher : « ou » à l'intérieur, « et » entre elles. */
export type Section = "competence" | "cadre";

/** Blocs de compétences « métier » visibles ; les autres sont regroupés sous « Compétences techniques ». */
const BUSINESS_BLOCKS = new Set(["pilotage", "donnees", "ux"]);

/** Compétences mobilisées par au moins un projet, rangées par bloc (ordre de la section Compétences). */
export const SKILL_GROUPS = skills
  .map((block) => ({ block, items: block.items.filter((s) => projects.some((p) => p.skills?.includes(s.id))) }))
  .filter((g) => g.items.length > 0)
  .map((g) => ({ ...g, technical: !BUSINESS_BLOCKS.has(g.block.id) }));

const SKILL_IDS = SKILL_GROUPS.flatMap((g) => g.items.map((s) => s.id));

function readList<T extends string>(params: URLSearchParams, key: string, allowed: readonly T[]): T[] {
  return (params.get(key)?.split(",") ?? []).filter((v): v is T => (allowed as readonly string[]).includes(v));
}

/** Tri par défaut : projets clés d'abord dès qu'un profil est choisi (sans profil, il n'y en a pas). */
export const defaultSort = (profile: ProfileId | null): Sort => (profile ? "key" : "recent");

/** État des filtres lu dans l'URL (?profil=ba&competence=a,b&cadre=utt&tri=oldest). */
export function readState(params: URLSearchParams): FilterState {
  const profile = parseProfile(params.get("profil"));
  const sort = params.get("tri");
  return {
    profile,
    competences: readList(params, "competence", SKILL_IDS),
    frames: readList(params, "cadre", FRAMES),
    sort: sort === "oldest" || sort === "recent" || (sort === "key" && profile) ? (sort as Sort) : defaultSort(profile),
  };
}

const inSection = (p: Project, section: Section, values: string[]) => {
  if (!values.length) return true;
  if (section === "competence") return values.some((v) => p.skills?.includes(v));
  return values.includes(frameOf(p));
};

const sectionValues = (s: FilterState, section: Section): string[] =>
  section === "competence" ? s.competences : s.frames;

/** Le projet passe-t-il les filtres ? (option : ignorer une section, pour les compteurs) */
export function matches(p: Project, s: FilterState, ignore?: Section): boolean {
  if (s.profile && !p.profiles.includes(s.profile)) return false;
  return (["competence", "cadre"] as Section[]).every((sec) => sec === ignore || inSection(p, sec, sectionValues(s, sec)));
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
export const activeCount = (s: FilterState) => (s.profile ? 1 : 0) + s.competences.length + s.frames.length;
