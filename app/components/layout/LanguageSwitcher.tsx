import { useTranslation } from "react-i18next";
import { LANGS, setLanguage } from "~/i18n";

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  return (
    <div role="group" aria-label={t("lang.label")} className="flex gap-1 rounded-full bg-plum-900 p-1">
      {LANGS.map((lang) => {
        const active = i18n.language === lang;
        return (
          <button
            key={lang}
            type="button"
            lang={lang}
            aria-pressed={active}
            onClick={() => setLanguage(lang)}
            className={`min-h-8 min-w-11 rounded-full px-3 font-display text-sm font-semibold uppercase transition-colors ${
              active ? "bg-lavender-300 text-plum-950" : "text-white hover:bg-plum-700"
            }`}
          >
            {/* Nom accessible = texte visible + nom complet (WCAG 2.5.3) */}
            {lang}
            <span className="sr-only"> ({t(`lang.${lang}`)})</span>
          </button>
        );
      })}
    </div>
  );
}
