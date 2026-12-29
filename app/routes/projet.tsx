import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { ProjectVisual, formatProjectMeta } from "~/components/projects/ProjectCard";
import { Arrow } from "~/components/ui/Arrow";
import { ProjectMentions } from "~/components/ui/ProjectMentions";
import { getNeighbours, getProject, getSkill, inFrench } from "~/data";
import type { L } from "~/data/types";
import { useLocalized } from "~/i18n";
import { useProfileLink } from "~/profile";
import { seo } from "~/seo";
import type { Route } from "./+types/projet";

export const meta: Route.MetaFunction = ({ params }) => {
  const project = getProject(params.slug);
  if (!project) return [{ title: "Projet introuvable | Hélèna Chevalier" }, { name: "robots", content: "noindex" }];
  return seo({
    title: `${inFrench(project.title)} | Hélèna Chevalier`,
    description: project.summary.fr,
    path: `/projets/${project.slug}`,
    type: "article",
  });
};

/** Une section de l'étude de cas, affichée seulement si elle a du contenu. */
function CaseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass flex flex-col gap-3 rounded-2xl p-6">
      <h2 className="font-display text-xl font-semibold text-plum-800">{title}</h2>
      {children}
    </section>
  );
}

const chip = "rounded-full bg-lavender-100 px-3 py-1 text-sm font-medium text-plum-800";

export default function Projet({ params }: Route.ComponentProps) {
  const { t } = useTranslation();
  const l = useLocalized();
  const link = useProfileLink();
  const project = getProject(params.slug);

  if (!project) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:px-10">
        <h1 className="font-display text-4xl font-bold text-plum-800">{t("notFound.title")}</h1>
        <p className="mt-4">{t("project.notFound")}</p>
        <Link to={link("/projets")} className="mt-8 inline-block font-semibold text-plum-600 underline">
          {t("project.back")}
        </Link>
      </div>
    );
  }

  const cs = project.caseStudy ?? {};
  const text = (v?: L) => (v ? <p className="leading-relaxed">{l(v)}</p> : null);
  const skills = (project.skills ?? []).map((id) => ({ id, skill: getSkill(id) })).filter((s) => s.skill);
  const hasCase = Boolean(cs.context || cs.problem || cs.role || cs.approach?.length || cs.deliverables?.length || cs.outcome || cs.highlights?.length);
  const { previous, next } = getNeighbours(project.slug);

  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-12 sm:px-6 lg:px-10">
      <Link to={link("/projets")} className="self-start font-semibold text-plum-600 underline-offset-4 hover:underline">
        <Arrow direction="left" />
        {t("project.back")}
      </Link>

      {/* En-tête : visuel, période / équipe, titre, résumé, rôles, lien */}
      <header className="glass grid gap-6 rounded-3xl p-6 sm:p-8 md:grid-cols-3">
        <ProjectVisual project={project} className="h-40 md:h-full md:min-h-40" />
        <div className="flex flex-col gap-3 md:col-span-2">
          <p className="text-sm text-ink-muted">{formatProjectMeta(project, t, l, { withDates: true })}</p>
          <h1 className="font-display text-3xl font-bold text-plum-800 sm:text-4xl"><ProjectMentions text={l(project.title)} /></h1>
          <p className="text-lg leading-relaxed">{l(project.summary)}</p>
          {project.roles.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {project.roles.map((role) => (
                <li key={role.fr} className={chip}>
                  {l(role)}
                </li>
              ))}
            </ul>
          )}
          {project.links?.repo && (
            <a
              href={project.links.repo}
              className="self-start font-semibold text-plum-600 underline underline-offset-2"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t("project.repo")}
            </a>
          )}
        </div>
      </header>

      {/* Étude de cas : seules les sections remplies apparaissent (rien d'inventé) */}
      {hasCase ? (
        <div className="grid gap-6 md:grid-cols-2">
          {cs.context && <CaseSection title={t("project.sections.context")}>{text(cs.context)}</CaseSection>}
          {cs.problem && <CaseSection title={t("project.sections.problem")}>{text(cs.problem)}</CaseSection>}
          {cs.role && <CaseSection title={t("project.sections.role")}>{text(cs.role)}</CaseSection>}
          {cs.approach && cs.approach.length > 0 && (
            <div className="md:col-span-2">
              <CaseSection title={t("project.sections.approach")}>
                <ol className="flex flex-col gap-2">
                  {cs.approach.map((step, i) => (
                    <li key={step.fr} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-plum-800 text-sm font-semibold text-white"
                      >
                        {i + 1}
                      </span>
                      <span className="pt-0.5 leading-relaxed">{l(step)}</span>
                    </li>
                  ))}
                </ol>
              </CaseSection>
            </div>
          )}
          {cs.deliverables && cs.deliverables.length > 0 && (
            <CaseSection title={t("project.sections.deliverables")}>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-plum-600">
                {cs.deliverables.map((d) => (
                  <li key={d.fr}>{l(d)}</li>
                ))}
              </ul>
            </CaseSection>
          )}
          {cs.outcome && <CaseSection title={t("project.sections.outcome")}>{text(cs.outcome)}</CaseSection>}
          {cs.highlights && cs.highlights.length > 0 && (
            <CaseSection title={t("project.sections.highlights")}>
              <ul className="flex flex-wrap gap-2">
                {cs.highlights.map((h) => (
                  <li key={h.fr} className={chip}>
                    {l(h)}
                  </li>
                ))}
              </ul>
            </CaseSection>
          )}
        </div>
      ) : (
        <p className="glass rounded-2xl p-5 text-ink-muted">{t("project.caseSoon")}</p>
      )}

      {(skills.length > 0 || (project.tools?.length ?? 0) > 0) && (
        <div className="grid gap-6 md:grid-cols-2">
          {skills.length > 0 && (
            <CaseSection title={t("project.sections.skills")}>
              {/* Chaque compétence ouvre la liste des projets filtrée sur elle */}
              <ul className="flex flex-wrap gap-2">
                {skills.map(({ id, skill }) => (
                  <li key={id}>
                    <Link to={link(`/projets?competence=${id}`)} className={`${chip} inline-block hover:bg-plum-800 hover:text-white`}>
                      {skill && l(skill.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </CaseSection>
          )}
          {project.tools && project.tools.length > 0 && (
            <CaseSection title={t("project.sections.tools")}>
              <ul className="flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <li key={tool} className={chip}>
                    {tool}
                  </li>
                ))}
              </ul>
            </CaseSection>
          )}
        </div>
      )}

      {/* Projet précédent / suivant */}
      {(previous || next) && (
        <nav aria-label={t("project.neighbours")} className="grid gap-4 border-t border-lavender-100 pt-6 sm:grid-cols-2">
          {previous ? (
            <Link to={link(`/projets/${previous.slug}`)} className="glass flex flex-col gap-1 rounded-2xl p-4 hover:bg-white">
              <span className="text-sm text-ink-muted">
                <Arrow direction="left" />
                {t("project.previous")}
              </span>
              <span className="font-display font-semibold text-plum-800">{l(previous.title)}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={link(`/projets/${next.slug}`)} className="glass flex flex-col gap-1 rounded-2xl p-4 text-right hover:bg-white">
              <span className="text-sm text-ink-muted">
                {t("project.next")}
                <Arrow />
              </span>
              <span className="font-display font-semibold text-plum-800">{l(next.title)}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
