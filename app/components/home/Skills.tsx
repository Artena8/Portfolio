import { useTranslation } from "react-i18next";
import { ScrollHint } from "~/components/ui/ScrollHint";
import { skills, softSkills } from "~/data";
import type { Level, Skill, SkillBlock } from "~/data/types";
import { useLocalized } from "~/i18n";

const LEVELS: Level[] = [1, 2, 3, 4];

/** Étoiles décoratives (pleines / contour) ; le niveau est lu en texte par les lecteurs d'écran. */
function Stars({ level, labelled = true }: { level: Level; labelled?: boolean }) {
  const { t } = useTranslation();
  return (
    <span className="flex shrink-0 items-center">
      <span aria-hidden="true" className="flex gap-0.5 text-plum-600">
        {LEVELS.map((n) => (
          <svg key={n} viewBox="0 0 24 24" className="size-3.5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill={n <= level ? "currentColor" : "none"}>
            <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3.1-5.4 3.1 1.2-6-4.5-4.2 6.1-.7L12 3Z" />
          </svg>
        ))}
      </span>
      {labelled && <span className="sr-only">{t("skills.levelSr", { level, label: t(`skills.levels.${level}`) })}</span>}
    </span>
  );
}

/** « suite Atlassian (**Jira**, Confluence) » : les passages entre ** sont en gras. */
function Details({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-ink">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

function SkillRow({ skill }: { skill: Skill }) {
  const l = useLocalized();
  return (
    <li className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
      <span className="min-w-0 text-ink">
        {l(skill.label)}
        {skill.details && (
          <span className="text-ink-muted">
            {" "}
            (<Details text={skill.details} />)
          </span>
        )}
      </span>
      {skill.level && <Stars level={skill.level} />}
    </li>
  );
}

function Block({ block }: { block: SkillBlock }) {
  const l = useLocalized();
  return (
    <article className="glass flex flex-col gap-2 rounded-2xl p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-display text-lg font-semibold text-plum-800">{l(block.title)}</h3>
        <p className="text-xs text-ink-muted">{l(block.tagline)}</p>
      </header>
      <ul className="divide-y divide-lavender-100">
        {block.items.map((s) => (
          <SkillRow key={s.id} skill={s} />
        ))}
      </ul>
    </article>
  );
}

export function Skills() {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <section id="competences" aria-labelledby="competences-title" className="py-12">
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 id="competences-title" className="font-display text-3xl font-bold text-plum-800 sm:text-4xl">
            {t("skills.title")}
          </h2>
          {/* Légende compacte de l'échelle des niveaux */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink">
            <p className="font-semibold text-plum-800">{t("skills.legendTitle")}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
              {LEVELS.map((level) => (
                <li key={level} className="flex items-center gap-1.5">
                  {/* Le libellé visible suffit : pas de texte caché en double */}
                  <Stars level={level} labelled={false} />
                  <span>{t(`skills.levels.${level}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 6 blocs en 3 × 2 (2 colonnes sur tablette, 1 sur mobile) */}
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((b) => (
            <Block key={b.id} block={b} />
          ))}
        </div>

        {/* Soft skills : affichées seulement quand chaque qualité a sa preuve */}
        {softSkills.length > 0 && (
          <div className="mt-10">
            <h3 className="font-display text-xl font-semibold text-plum-800">{t("skills.softTitle")}</h3>
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {softSkills.map((s) => (
                <li key={s.id} className="glass rounded-2xl p-4 text-sm">
                  <p className="font-display font-semibold text-plum-800">{l(s.title)}</p>
                  <p className="mt-1 text-ink-muted">{l(s.proof)}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ScrollHint href="#certifications" />
      </div>
    </section>
  );
}
