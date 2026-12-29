import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { ProjectCard } from "~/components/projects/ProjectCard";
import { ScrollHint } from "~/components/ui/ScrollHint";
import { getTop3, site } from "~/data";
import type { ProfileId } from "~/data/types";
import { useLocalized } from "~/i18n";
import { PROFILES, withProfile } from "~/profile";
import { ProfileSelector } from "./ProfileSelector";

type Props = {
  profile: ProfileId;
  onSelect: (profile: ProfileId) => void;
};

/**
 * Sélection éditoriale (site.json > top3), pas un filtre.
 * Le sélecteur de profil est dans la section : on choisit et on voit le résultat au même endroit.
 * Les 3 listes sont dans le HTML (bots) ; seule celle du profil choisi est affichée.
 */
export function Top3({ profile, onSelect }: Props) {
  const { t } = useTranslation();
  const l = useLocalized();
  const [announce, setAnnounce] = useState("");
  const previous = useRef(profile);

  // Annonce le changement aux lecteurs d'écran (pas au premier affichage)
  useEffect(() => {
    if (previous.current === profile) return;
    previous.current = profile;
    setAnnounce(
      t("top3.announce", {
        profile: t(`profiles.${profile}`),
        list: getTop3(profile).map((p) => l(p.title)).join(", "),
      }),
    );
  }, [profile, t, l]);

  return (
    <section id="top3" aria-labelledby="top3-title" className="py-16">
      <div className="page-container">
        {/* Titre-question centré, sélecteur juste dessous, puis « mes preuves » */}
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
          <h2 id="top3-title" className="font-display text-3xl font-bold text-plum-800 sm:text-4xl">
            {t("top3.title")}
          </h2>
          <div className="w-full">
            <ProfileSelector value={profile} onChange={onSelect} controls="top3-cartes" labelledBy="top3-title" />
          </div>
          <p className="font-display text-lg font-medium text-plum-800">{t("top3.proof")}</p>
        </div>

        <div id="top3-cartes">
          {PROFILES.map((p) => (
            <div key={p} hidden={p !== profile} className="mt-8">
              {/* Titre lu par les lecteurs d'écran et les bots ; le sélecteur l'indique déjà visuellement */}
              <h3 className="sr-only">{t("top3.for", { profile: t(`profiles.${p}`) })}</h3>
              <ul className="grid gap-6 md:grid-cols-3">
                {getTop3(p).map((project) => (
                  <li key={project.slug} className="card-in">
                    <ProjectCard project={project} href={withProfile(`/projets/${project.slug}`, p)} headingLevel="h4" />
                  </li>
                ))}
              </ul>
              <div className="card-in mt-8 flex flex-wrap items-center justify-center gap-3">
                {/* CV du profil de ce panneau (masqué tant que le PDF n'existe pas) */}
                {site.cv[p] && (
                  <a
                    href={`${import.meta.env.BASE_URL}${site.cv[p]}`}
                    download
                    className="rounded-xl bg-plum-800 px-6 py-3.5 font-display text-sm font-semibold tracking-wide text-white uppercase hover:bg-plum-950"
                  >
                    {t("hero.cv")}
                    <span className="sr-only"> ({t("hero.cvDetail", { profile: t(`profiles.${p}`) })})</span>
                  </a>
                )}
                <Link
                  to={withProfile("/projets", p)}
                  className="rounded-xl border-2 border-plum-800 px-6 py-3 font-display text-sm font-semibold tracking-wide text-plum-800 uppercase hover:bg-plum-800 hover:text-white"
                >
                  {t("top3.seeAll")}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <p aria-live="polite" className="sr-only">
          {announce}
        </p>

        <ScrollHint href="#parcours" />
      </div>
    </section>
  );
}
