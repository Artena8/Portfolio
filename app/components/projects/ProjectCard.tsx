import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { TFunction } from "i18next";
import type { L, Project } from "~/data/types";
import { Arrow } from "~/components/ui/Arrow";
import { ProjectMentions } from "~/components/ui/ProjectMentions";
import { useLocalized } from "~/i18n";

type Props = {
  project: Project;
  /** Lien vers l'étude de cas, avec le profil déjà appliqué */
  href: string;
  headingLevel?: "h2" | "h3" | "h4";
  /** Pastille au-dessus du titre (« Projet clé » pour le profil choisi) */
  badge?: string;
};

/** Période, dates, UE et équipe, séparées par des virgules. */
export function formatProjectMeta(
  project: Project,
  t: TFunction,
  l: (text: L | string) => string,
  { withDates }: { withDates: boolean },
) {
  return [
    t(`periods.${project.period}`),
    withDates && project.dates ? l(project.dates) : null,
    project.course && project.course !== l(project.title) ? t("project.course", { code: project.course }) : null,
    project.team ? l(project.team) : null,
  ]
    .filter(Boolean)
    .join(", ");
}

/** Logo du projet, ou emplacement irisé (code d'UE ou initiale) pour garder les cartes alignées. */
export function ProjectVisual({ project, className = "h-28" }: { project: Project; className?: string }) {
  const l = useLocalized();
  if (project.image) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-white/80 p-3 ${className}`}
        style={{ backgroundColor: project.image.background }}
      >
        <img
          src={`${import.meta.env.BASE_URL}${project.image.src}`}
          alt={l(project.image.alt)}
          loading="lazy"
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }
  // Texte sur une pastille pleine (jamais directement sur le dégradé : contraste)
  return (
    <div aria-hidden="true" className={`holo-ring flex items-center justify-center rounded-xl ${className}`}>
      <span className="rounded-xl bg-plum-950 px-4 py-2 font-display text-2xl font-bold text-lavender-100">
        {project.course ?? l(project.title).charAt(0)}
      </span>
    </div>
  );
}

export function ProjectCard({ project, href, headingLevel = "h3", badge }: Props) {
  const { t } = useTranslation();
  const l = useLocalized();
  const Heading = headingLevel;

  return (
    <article className="flex h-full flex-col gap-3 glass rounded-2xl p-5">
      <ProjectVisual project={project} />
      {badge && (
        <p className="self-start rounded-full bg-plum-800 px-2.5 py-0.5 text-xs font-semibold text-white">{badge}</p>
      )}
      <p className="text-sm text-ink-muted">{formatProjectMeta(project, t, l, { withDates: false })}</p>

      <Heading className="font-display text-xl font-semibold text-plum-800"><ProjectMentions text={l(project.title)} /></Heading>

      <p className="text-ink-muted">{l(project.summary)}</p>

      {project.roles.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {project.roles.map((role) => (
            <li key={role.fr} className="rounded-full bg-lavender-100 px-3 py-1 text-sm font-medium text-plum-800">
              {l(role)}
            </li>
          ))}
        </ul>
      )}

      <Link to={href} className="mt-auto pt-2 font-semibold text-plum-600 underline-offset-4 hover:underline">
        {t("project.readCase")}
        <span className="sr-only"> : {l(project.title)}</span>
        <Arrow />
      </Link>
    </article>
  );
}
