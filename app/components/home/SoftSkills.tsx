import { useTranslation } from "react-i18next";
import { Arrow } from "~/components/ui/Arrow";
import { ProjectMentions } from "~/components/ui/ProjectMentions";
import { softSkills } from "~/data";
import type { SoftSkill } from "~/data/types";
import { useLocalized } from "~/i18n";

/** Une icône décorative par qualité ; étoile par défaut pour une qualité ajoutée plus tard. */
function SoftSkillIcon({ id }: { id: SoftSkill["id"] }) {
  const paths: Record<string, string> = {
    // Loupe
    "analyse-rigueur": "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM20 20l-4.9-4.9M8 10.5l2 2 3-3.5",
    // Liste cochée
    organisation: "m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6.5h8M12 12.5h8M12 18.5h8",
    // Boussole
    autonomie: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15.5 8.5l-2 5-5 2 2-5 5-2Z",
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[id] ?? "m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3.1-5.4 3.1 1.2-6-4.5-4.2 6.1-.7L12 3Z"} />
    </svg>
  );
}

/** « On dit de moi que je suis… » : un adjectif par carte, puis sa preuve (action → résultat). */
export function SoftSkills() {
  const { t } = useTranslation();
  const l = useLocalized();

  // Affichées seulement quand chaque qualité a sa preuve
  if (softSkills.length === 0) return null;

  return (
    <>
      <h2 id="qualites-title" className="text-center font-display text-3xl font-bold text-plum-800 sm:text-4xl">
        {t("skills.softTitle")}
      </h2>
      <ul aria-labelledby="qualites-title" className="mt-6 mb-6 grid gap-4 md:grid-cols-3">
        {softSkills.map((s) => {
          const [action, result] = l(s.proof).split(" → ");
          return (
            <li key={s.id} className="holo-ring rounded-3xl p-0.5">
              <div className="flex h-full flex-col items-center gap-3 rounded-[calc(1.5rem-2px)] bg-white p-6 text-center">
                <span className="holo-ring flex size-14 items-center justify-center rounded-full text-plum-950">
                  <SoftSkillIcon id={s.id} />
                </span>
                <p className="font-display text-2xl font-bold text-plum-800">{l(s.title)}</p>
                <p className="text-ink-muted"><ProjectMentions text={action} /></p>
                {result && (
                  <p className="mt-auto w-full rounded-xl bg-lavender-100 px-4 py-3 font-medium text-plum-800">
                    <Arrow />{" "}
                    <ProjectMentions text={result} />
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
