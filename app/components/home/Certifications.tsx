import { useTranslation } from "react-i18next";
import { certifications } from "~/data";
import { useLocalized } from "~/i18n";
import { CertIcon } from "./CertBadge";
import { SoftSkills } from "./SoftSkills";

/** « 2026-05 » → « mai 2026 » ; « 2025 » → « 2025 ». */
function formatDate(date: string, lang: string) {
  const [year, month] = date.split("-").map(Number);
  if (!month) return String(year);
  return new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, month - 1, 1));
}

/** Qualités avec leur preuve, puis certifications (organisme, date, lien de vérification s'il existe). */
export function Certifications() {
  const { t, i18n } = useTranslation();
  const l = useLocalized();

  return (
    <section id="certifications" aria-labelledby="certifications-title" className="pt-12 pb-4">
      <div className="page-container">
        <SoftSkills />
        <h2 id="certifications-title" className="font-display text-3xl font-bold text-plum-800 sm:text-4xl">
          {t("certs.title")}
        </h2>

        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {certifications.map((c) => (
            <li key={c.id} className="glass flex items-start gap-4 rounded-2xl p-5">
              <span className="holo-ring flex size-11 shrink-0 items-center justify-center rounded-xl text-plum-950">
                <CertIcon icon={c.icon} />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="font-display font-semibold text-plum-800">{l(c.title)}</h3>
                <p className="text-sm text-ink-muted">
                  {c.issuer}, <time dateTime={c.date}>{formatDate(c.date, i18n.language)}</time>
                </p>
                {c.verifyUrl && (
                  <a
                    href={c.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start text-sm font-semibold text-plum-600 underline underline-offset-2"
                  >
                    {t("certs.verify")}
                    <span className="sr-only"> : {l(c.title)}</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
