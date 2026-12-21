import { useTranslation } from "react-i18next";

export function SkipLink() {
  const { t } = useTranslation();
  return (
    <a
      href="#contenu"
      className="sr-only z-50 rounded-lg bg-lavender-300 px-4 py-3 font-semibold text-plum-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {t("skipLink")}
    </a>
  );
}
