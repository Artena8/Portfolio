import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ProfileId } from "~/data/types";
import { useLocalized } from "~/i18n";
import { PROFILES } from "~/profile";
import { FRAMES, SKILL_GROUPS, TOOLS, activeCount, countFor, type FilterState, type Section } from "./filters";

type Props = {
  state: FilterState;
  onProfile: (profile: ProfileId | null) => void;
  onToggle: (section: Section, value: string) => void;
  onClear: () => void;
};

/** Ligne case à cocher : libellé court sur une ligne, nombre de projets à droite ; grisée si 0 résultat. */
function CheckRow({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  const disabled = count === 0 && !checked;
  return (
    <label
      className={`flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm ${
        disabled ? "cursor-not-allowed text-ink-muted/60" : "cursor-pointer text-ink hover:bg-lavender-100"
      }`}
    >
      <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} className="size-4 shrink-0 accent-plum-800" />
      <span className="min-w-0 flex-1 truncate" title={label}>
        {label}
      </span>
      <span className="text-xs tabular-nums text-ink-muted">{count}</span>
    </label>
  );
}

/** Section repliable : en-tête bouton (aria-expanded) + badge du nombre de filtres actifs. */
function Collapsible({ title, active, defaultOpen, children }: { title: string; active: number; defaultOpen: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen || active > 0);
  const id = useId();
  return (
    <div className="border-t border-lavender-100 pt-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-1 text-left font-display text-sm font-semibold text-plum-800 hover:bg-lavender-100"
      >
        <span className="flex items-center gap-2">
          {title}
          {active > 0 && <span className="rounded-full bg-plum-800 px-2 py-0.5 text-xs font-semibold text-white">{active}</span>}
        </span>
        <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} fill="currentColor">
          <path d="M3 6l5 5 5-5H3Z" />
        </svg>
      </button>
      <div id={id} hidden={!open} className="pt-1">
        {children}
      </div>
    </div>
  );
}

export function ProjectFilters({ state, onProfile, onToggle, onClear }: Props) {
  const { t } = useTranslation();
  const l = useLocalized();
  const [queries, setQueries] = useState({ business: "", technical: "" });
  const [toolQuery, setToolQuery] = useState("");
  const visibleTools = TOOLS.filter((tool) => tool.toLowerCase().includes(toolQuery.trim().toLowerCase()));
  const n = activeCount(state);

  /** Groupes d'une catégorie (métier ou technique), filtrés par la recherche de cette catégorie. */
  const groupsFor = (technical: boolean) => {
    const q = queries[technical ? "technical" : "business"].trim().toLowerCase();
    return SKILL_GROUPS.filter((g) => g.technical === technical)
      .map((g) => ({
        ...g,
        items: g.items.filter((s) => !q || l(s.short ?? s.label).toLowerCase().includes(q) || l(s.label).toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length > 0);
  };
  const activeIn = (technical: boolean) =>
    SKILL_GROUPS.filter((g) => g.technical === technical).flatMap((g) => g.items).filter((s) => state.competences.includes(s.id)).length;

  /** Une catégorie de compétences : section repliable avec sa recherche et ses groupes. */
  const skillSection = (technical: boolean) => {
    const key = technical ? "technical" : "business";
    const groups = groupsFor(technical);
    return (
      <Collapsible
        title={t(technical ? "projects.filters.skillsTechnical" : "projects.filters.skillsBusiness")}
        active={activeIn(technical)}
        defaultOpen={!technical}
      >
        <label className="sr-only" htmlFor={`filtre-competence-${key}`}>
          {t("projects.filters.search")}
        </label>
        <input
          id={`filtre-competence-${key}`}
          type="search"
          value={queries[key]}
          onChange={(e) => setQueries((v) => ({ ...v, [key]: e.target.value }))}
          placeholder={t("projects.filters.search")}
          className="mb-1 min-h-11 w-full rounded-lg border border-lavender-200 bg-white px-3 text-sm text-ink placeholder:text-ink-muted"
        />
        {groups.map(skillGroup)}
        {groups.length === 0 && <p className="px-2 py-2 text-sm text-ink-muted">{t("projects.filters.noMatch")}</p>}
      </Collapsible>
    );
  };

  const skillGroup = (g: (typeof SKILL_GROUPS)[number]) => (
    <div key={g.block.id} role="group" aria-label={l(g.block.title)} className="flex flex-col">
      <p className="px-2 pt-2 pb-0.5 text-xs font-semibold text-ink-muted">{l(g.block.title)}</p>
      {g.items.map((s) => (
        <CheckRow
          key={s.id}
          label={l(s.short ?? s.label)}
          count={countFor(state, "competence", s.id)}
          checked={state.competences.includes(s.id)}
          onChange={() => onToggle("competence", s.id)}
        />
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-plum-800">{t("projects.filters.title")}</h2>
        {n > 0 && (
          <button type="button" onClick={onClear} className="min-h-11 px-1 text-sm font-semibold text-plum-600 underline underline-offset-2">
            {t("projects.filters.clear", { count: n })}
          </button>
        )}
      </div>

      {/* Profil : radios compactes, synchronisées avec ?profil= */}
      <fieldset className="flex flex-col">
        <legend className="mb-1 text-xs font-semibold tracking-wide text-plum-800 uppercase">{t("projects.filters.profile")}</legend>
        {([null, ...PROFILES] as (ProfileId | null)[]).map((p) => {
          const checked = state.profile === p;
          return (
            <label
              key={p ?? "all"}
              className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm ${
                checked ? "bg-lavender-100 font-semibold text-plum-800" : "text-ink hover:bg-lavender-100"
              }`}
            >
              <input type="radio" name="profil" checked={checked} onChange={() => onProfile(p)} className="size-4 shrink-0 accent-plum-800" />
              {p ? t(`profiles.${p}`) : t("projects.allProfiles")}
            </label>
          );
        })}
      </fieldset>

      {/* Deux catégories séparées : compétences métier (ouverte), compétences techniques (repliée) */}
      {skillSection(false)}
      {skillSection(true)}

      <Collapsible title={t("projects.filters.tools")} active={state.tools.length} defaultOpen={false}>
        <label className="sr-only" htmlFor="filtre-outil">
          {t("projects.filters.searchTools")}
        </label>
        <input
          id="filtre-outil"
          type="search"
          value={toolQuery}
          onChange={(e) => setToolQuery(e.target.value)}
          placeholder={t("projects.filters.searchTools")}
          className="mb-1 min-h-11 w-full rounded-lg border border-lavender-200 bg-white px-3 text-sm text-ink placeholder:text-ink-muted"
        />
        {visibleTools.length === 0 && <p className="px-2 py-2 text-sm text-ink-muted">{t("projects.filters.noToolMatch")}</p>}
        {visibleTools.map((tool) => (
          <CheckRow
            key={tool}
            label={tool}
            count={countFor(state, "outil", tool)}
            checked={state.tools.includes(tool)}
            onChange={() => onToggle("outil", tool)}
          />
        ))}
      </Collapsible>

      <Collapsible title={t("projects.filters.frame")} active={state.frames.length} defaultOpen>
        {FRAMES.map((f) => (
          <CheckRow
            key={f}
            label={t(`projects.frames.${f}`)}
            count={countFor(state, "cadre", f)}
            checked={state.frames.includes(f)}
            onChange={() => onToggle("cadre", f)}
          />
        ))}
      </Collapsible>
    </div>
  );
}
