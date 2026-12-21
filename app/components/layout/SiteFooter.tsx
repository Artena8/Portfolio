import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { site } from "~/data";

export function SiteFooter() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="on-dark bg-plum-950 text-white">
      <div className="page-container flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-display font-semibold">{t("footer.contact")}</p>
          <a href={`mailto:${site.email}`} className="text-lavender-200 hover:text-white">
            {site.email}
          </a>
        </div>
        <ul className="flex flex-wrap gap-6">
          <li>
            <a href={site.links.linkedin} className="text-lavender-200 hover:text-white" rel="me noopener noreferrer" target="_blank">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={site.links.github} className="text-lavender-200 hover:text-white" rel="me noopener noreferrer" target="_blank">
              GitHub
            </a>
          </li>
          <li>
            <Link to="/mentions-legales" className="text-lavender-200 hover:text-white">
              {t("footer.legal")}
            </Link>
          </li>
        </ul>
      </div>
      <p className="border-t border-plum-700 px-4 py-4 text-center text-sm text-lavender-200">
        © {year} {site.name}. {t("footer.rights")}
      </p>
    </footer>
  );
}
