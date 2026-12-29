import { Trans, useTranslation } from "react-i18next";
import { ScrollHint } from "~/components/ui/ScrollHint";
import { SocialIcon } from "~/components/ui/SocialIcon";
import { certifications, site } from "~/data";
import type { Certification, ProfileId } from "~/data/types";
import { PROFILES } from "~/profile";
import { CertBadge } from "./CertBadge";
import { RoleTyper } from "./RoleTyper";

type Props = {
  profile: ProfileId;
  explicit: boolean;
};

export function Hero({ profile, explicit }: Props) {
  const { t } = useTranslation();
  const roles = PROFILES.map((p) => t(`profiles.${p}`));
  const badges = certifications.filter((c): c is Certification & { badge: NonNullable<Certification["badge"]> } => Boolean(c.badge));
  const base = import.meta.env.BASE_URL;

  const socials = [
    { name: "linkedin", label: "LinkedIn", href: site.links.linkedin },
    { name: "github", label: "GitHub", href: site.links.github },
  ] as const;

  return (
    // Plein écran : hauteur de la fenêtre moins la barre de navigation (4.5rem)
    <section
      aria-labelledby="hero-title"
      className="on-dark flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden bg-plum-950 pt-10 pb-6 text-white"
    >
      {/* Le Hero seul garde des marges latérales plus larges : contenu resserré au centre */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <p className="self-start rounded-full border border-lavender-300 px-4 py-1.5 text-sm text-lavender-100 sm:text-base">
            {t("hero.availability")}
          </p>

          <h1 id="hero-title" className="font-display text-4xl leading-tight font-bold uppercase sm:text-6xl">
            {site.name}
          </h1>

          {/* Hauteur réservée au métier le plus long (2 lignes) : la page ne saute pas pendant la frappe */}
          <p className="min-h-[2lh] font-display text-2xl font-semibold text-lavender-300 uppercase sm:text-3xl xl:min-h-[1lh] xl:[:lang(en)_&]:min-h-[2lh]">
            <span className="sr-only">{t("hero.rolesLabel")} </span>
            <RoleTyper roles={roles} fixed={explicit ? t(`profiles.${profile}`) : null} />
          </p>

          <p className="text-lg leading-relaxed text-lavender-50">
            <Trans i18nKey="hero.tagline" components={{ b: <strong className="font-semibold text-white" /> }} />
          </p>

          <ul aria-label={t("hero.badgesLabel")} className="flex flex-wrap gap-3">
            {badges.map((c) => (
              <li key={c.id}>
                <CertBadge cert={c} />
              </li>
            ))}
          </ul>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-lavender-300 px-5 py-3 font-display text-sm font-semibold tracking-wide text-white uppercase hover:bg-plum-900"
            >
              <SocialIcon name="mail" />
              {t("hero.contact")}
            </a>

            <ul className="flex gap-2">
              {socials.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    rel="me noopener noreferrer"
                    target="_blank"
                    aria-label={s.label}
                    className="flex size-12 items-center justify-center rounded-xl bg-plum-900 text-lavender-100 hover:bg-plum-700 hover:text-white"
                  >
                    <SocialIcon name={s.name} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mx-auto w-56 sm:w-72 lg:col-span-5 lg:w-full lg:max-w-sm">
          {/* Halo holographique : uniquement autour de la photo, jamais derrière le texte */}
          <div aria-hidden="true" className="holo-ring absolute -inset-5 rounded-[3rem] opacity-45 blur-3xl" />
          <div className="holo-ring relative rounded-[1.75rem] p-1.5">
            <img
              src={`${base}img/helena-chevalier.jpg`}
              alt={t("hero.photoAlt")}
              width={720}
              height={720}
              fetchPriority="high"
              className="aspect-square w-full rounded-3xl"
            />
          </div>
        </div>
      </div>

      <ScrollHint href="#top3" tone="dark" />
    </section>
  );
}
