import { useTranslation } from "react-i18next";
import { SocialIcon } from "~/components/ui/SocialIcon";
import { site } from "~/data";
import type { ProfileId } from "~/data/types";
import { PROFILES } from "~/profile";

type Props = { profile: ProfileId };

/** Contact : liens simples (pas de formulaire) + CV du profil choisi. */
export function Contact({ profile }: Props) {
  const { t } = useTranslation();
  const base = import.meta.env.BASE_URL;

  const socials = [
    { name: "linkedin", label: "LinkedIn", href: site.links.linkedin },
    { name: "github", label: "GitHub", href: site.links.github },
  ] as const;

  return (
    <section id="contact" aria-labelledby="contact-title" className="pt-4 pb-12">
      <div className="page-container">
        <div className="holo-ring mx-auto max-w-4xl rounded-3xl p-0.5">
          <div className="on-dark flex flex-col items-center gap-6 rounded-[calc(1.5rem-2px)] bg-plum-950 px-6 py-10 text-center text-white sm:px-12">
            <h2 id="contact-title" className="font-display text-3xl font-bold sm:text-4xl">
              {t("contact.title")}
            </h2>
            <p className="max-w-xl text-lavender-100">{t("contact.text")}</p>

            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center gap-2 rounded-xl bg-lavender-300 px-6 py-3.5 font-display text-sm font-semibold text-plum-950 hover:bg-lavender-100"
            >
              <SocialIcon name="mail" />
              {site.email}
            </a>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* CV du profil choisi ; les 3 liens restent dans le HTML pour les bots */}
              {PROFILES.map((p) => {
                const file = site.cv[p];
                if (!file) return null;
                return (
                  <a
                    key={p}
                    href={`${base}${file}`}
                    download
                    hidden={p !== profile}
                    className="rounded-xl border-2 border-lavender-300 px-5 py-3 font-display text-sm font-semibold tracking-wide text-white uppercase hover:bg-plum-900"
                  >
                    {t("hero.cv")}
                    <span className="sr-only"> ({t("hero.cvDetail", { profile: t(`profiles.${p}`) })})</span>
                  </a>
                );
              })}
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  rel="me noopener noreferrer"
                  target="_blank"
                  className="inline-flex items-center gap-2 rounded-xl bg-plum-900 px-5 py-3 font-display text-sm font-semibold text-lavender-100 hover:bg-plum-700 hover:text-white"
                >
                  <SocialIcon name={s.name} />
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
