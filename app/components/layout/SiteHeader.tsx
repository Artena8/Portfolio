import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import { site } from "~/data";
import { useProfile, useProfileLink } from "~/profile";
import { LanguageSwitcher } from "./LanguageSwitcher";

const NAV = [
  { to: "/projets", key: "nav.projects" },
  { to: "/#parcours", key: "nav.journey" },
  { to: "/#competences", key: "nav.skills" },
] as const;

export function SiteHeader() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const link = useProfileLink();
  const { profile } = useProfile();

  // Le menu mobile se referme à chaque navigation
  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  // CV du profil en cours (PO par défaut)
  const cvFile = site.cv[profile];
  const cvHref = cvFile ? `${import.meta.env.BASE_URL}${cvFile}` : null;

  const links = (
    <>
      {NAV.map((item) => (
        <li key={item.to}>
          <Link to={link(item.to)} className="block py-2 text-white no-underline hover:text-lavender-300">
            {t(item.key)}
          </Link>
        </li>
      ))}
      {cvHref && (
        <li>
          <a href={cvHref} className="block py-2 text-white no-underline hover:text-lavender-300">
            {t("nav.cv")}
          </a>
        </li>
      )}
    </>
  );

  return (
    <header className="on-dark sticky top-0 z-40 bg-plum-950 text-white">
      <div className="page-container flex items-center justify-between gap-6 py-4">
        <Link to={link("/")} className="flex items-center gap-3 text-white no-underline">
          {/* Logo de l'onglet (décoratif : le nom ci-dessous donne le nom du lien) */}
          <img
            src={`${import.meta.env.BASE_URL}img/logo-hc-96.png`}
            alt=""
            width={40}
            height={40}
            className="size-10 rounded-full ring-2 ring-lavender-300/60"
          />
          {/* Nom masqué visuellement sur mobile mais toujours lu */}
          <span className="sr-only font-display font-semibold tracking-wide uppercase sm:not-sr-only">{site.name}</span>
        </Link>

        <nav aria-label={t("nav.label")} className="flex items-center gap-6">
          <ul className="hidden items-center gap-8 font-display text-sm font-medium tracking-wide uppercase md:flex">
            {links}
          </ul>
          <LanguageSwitcher />
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-lg hover:bg-plum-900 md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
            onClick={() => setOpen((v) => !v)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </nav>
      </div>

      {open && (
        <ul
          id="menu-mobile"
          className="page-container border-t border-plum-700 pb-4 font-display text-sm font-medium tracking-wide uppercase md:hidden"
        >
          {links}
        </ul>
      )}
    </header>
  );
}
