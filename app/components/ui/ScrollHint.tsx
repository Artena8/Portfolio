import { useTranslation } from "react-i18next";

type Props = {
  /** Ancre de la section suivante (« #parcours ») */
  href: string;
  /** dark = sur fond violet (Hero), light = sur le fond holographique */
  tone?: "dark" | "light";
};

/** Flèche « Continuer » vers la section suivante (rebond léger, fixe si moins d'animations). */
export function ScrollHint({ href, tone = "light" }: Props) {
  const { t } = useTranslation();

  return (
    <a
      href={href}
      className={`mx-auto mt-10 flex w-fit flex-col items-center gap-1 rounded-xl px-4 py-2 font-display text-xs font-semibold tracking-widest uppercase ${
        tone === "dark" ? "text-lavender-200 hover:text-white" : "text-plum-800 hover:text-plum-600"
      }`}
    >
      {t("hero.continue")}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="scroll-hint size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v15M5 12l7 7 7-7" />
      </svg>
    </a>
  );
}
