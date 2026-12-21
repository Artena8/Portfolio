import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { ProjectCard } from "~/components/projects/ProjectCard";
import { ProjectFilters } from "~/components/projects/ProjectFilters";
import { activeCount, readState, results as filterResults, SKILL_GROUPS, type Section, type Sort } from "~/components/projects/filters";
import { projects, site } from "~/data";
import type { ProfileId } from "~/data/types";
import { useLocalized } from "~/i18n";
import { useHydrated, withProfile } from "~/profile";
import { seo } from "~/seo";
import type { Route } from "./+types/projets";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Projets | Hélèna Chevalier",
    description: "Tous les projets d'Hélèna Chevalier : études de cas en pilotage, analyse métier, gestion de projet SI et développement.",
    path: "/projets",
  });

const SECTION_PARAM: Record<Section, string> = { competence: "competence", outil: "outil", cadre: "cadre" };
const skillShort = new Map(SKILL_GROUPS.flatMap((g) => g.items.map((s) => [s.id, s] as const)));

export default function Projets() {
  const { t } = useTranslation();
  const l = useLocalized();
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);

  // Le HTML pré-rendu montre tous les projets ; les filtres de l'URL s'appliquent après l'hydratation.
  const state = readState(hydrated ? params : new URLSearchParams());
  const list = filterResults(state);
  const n = activeCount(state);
  const keyProjects = state.profile ? site.top3[state.profile] : [];

  const setParam = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const toggle = (section: Section, value: string) => {
    const current = section === "competence" ? state.competences : section === "outil" ? state.tools : state.frames;
    const next = current.includes(value as never) ? current.filter((v) => v !== value) : [...current, value];
    setParam(SECTION_PARAM[section], next.length ? next.join(",") : null);
  };
  const setProfile = (p: ProfileId | null) => setParam("profil", p);
  const clearAll = () => setParams(new URLSearchParams(state.sort !== "recent" ? { tri: state.sort } : {}), { replace: true, preventScrollReset: true });

  // Panneau mobile : Échap ferme, le focus va au panneau à l'ouverture
  useEffect(() => {
    if (!sheetOpen) return;
    sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  // Pastilles des filtres actifs (retirables)
  const pills: { key: string; label: string; remove: () => void }[] = [
    ...(state.profile ? [{ key: "profil", label: t(`profiles.${state.profile}`), remove: () => setProfile(null) }] : []),
    ...state.competences.map((id) => {
      const s = skillShort.get(id);
      return { key: `c-${id}`, label: s ? l(s.short ?? s.label) : id, remove: () => toggle("competence", id) };
    }),
    ...state.tools.map((tool) => ({ key: `o-${tool}`, label: tool, remove: () => toggle("outil", tool) })),
    ...state.frames.map((f) => ({ key: `f-${f}`, label: t(`projects.frames.${f}`), remove: () => toggle("cadre", f) })),
  ];

  return (
    <div className="page-container py-12">
      <h1 className="font-display text-4xl font-bold text-plum-800 sm:text-5xl">{t("projects.title")}</h1>

      <div className="mt-8 grid items-start gap-6 md:grid-cols-[18rem_minmax(0,1fr)]">
        {/* Fond du panneau mobile */}
        {sheetOpen && <div aria-hidden="true" className="fixed inset-0 z-40 bg-plum-950/50 md:hidden" onClick={() => setSheetOpen(false)} />}

        {/* Un seul bloc de filtres : barre latérale collante (≥ 768 px), panneau depuis le bas sur mobile */}
        <aside
          ref={sheetRef}
          tabIndex={-1}
          aria-label={t("projects.filters.title")}
          {...(sheetOpen ? { role: "dialog", "aria-modal": true } : {})}
          className={`${
            sheetOpen
              ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[85svh] flex-col overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl"
              : "hidden"
          } md:sticky md:top-24 md:z-auto md:block md:max-h-[calc(100svh-7rem)] md:overflow-y-auto md:rounded-2xl md:p-4 md:shadow-none glass focus:outline-none`}
        >
          <ProjectFilters state={state} onProfile={setProfile} onToggle={toggle} onClear={clearAll} />
          {/* Bouton fixe du panneau mobile */}
          <div className="sticky bottom-0 -mx-5 -mb-5 mt-4 bg-white p-4 shadow-[0_-4px_12px_rgba(42,18,80,0.08)] md:hidden">
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="min-h-12 w-full rounded-xl bg-plum-800 font-display text-sm font-semibold text-white"
            >
              {t("projects.filters.show", { count: list.length })}
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Ligne au-dessus de la grille : nombre, filtres actifs retirables, tri */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="min-h-11 rounded-xl border-2 border-plum-800 px-4 font-display text-sm font-semibold text-plum-800 md:hidden"
            >
              {t("projects.filters.open", { count: n })}
            </button>
            <p aria-live="polite" className="font-display font-semibold text-plum-800">
              {t("projects.countOf", { shown: list.length, total: projects.length })}
            </p>
            {pills.length > 0 && (
              <ul aria-label={t("projects.filters.active")} className="flex flex-wrap gap-2">
                {pills.map((p) => (
                  <li key={p.key}>
                    <button
                      type="button"
                      onClick={p.remove}
                      aria-label={t("projects.filters.remove", { label: p.label })}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-lavender-100 px-3 text-sm font-medium text-plum-800 hover:bg-lavender-200"
                    >
                      {p.label}
                      <span aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <label className="ml-auto flex items-center gap-2 text-sm text-ink">
              {t("projects.sort.label")}
              <select
                value={state.sort}
                onChange={(e) => setParam("tri", e.target.value === "recent" ? null : (e.target.value as Sort))}
                className="min-h-11 rounded-lg border border-lavender-200 bg-white px-2 text-sm text-ink"
              >
                <option value="recent">{t("projects.sort.recent")}</option>
                <option value="oldest">{t("projects.sort.oldest")}</option>
                {state.profile && <option value="key">{t("projects.sort.key")}</option>}
              </select>
            </label>
          </div>

          {list.length > 0 ? (
            <ul className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
              {list.map((p) => (
                <li key={p.slug} className="card-in">
                  <ProjectCard
                    project={p}
                    href={withProfile(`/projets/${p.slug}`, state.profile)}
                    headingLevel="h2"
                    badge={keyProjects.includes(p.slug) ? t("projects.keyProject") : undefined}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="glass flex flex-col items-center gap-4 rounded-2xl p-8 text-center">
              <p className="font-display text-lg font-semibold text-plum-800">{t("projects.empty")}</p>
              <button
                type="button"
                onClick={clearAll}
                className="min-h-11 rounded-xl bg-plum-800 px-5 font-display text-sm font-semibold text-white hover:bg-plum-950"
              >
                {t("projects.clearAll")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
