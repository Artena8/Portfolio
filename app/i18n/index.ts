import i18n from "i18next";
import { useEffect } from "react";
import { initReactI18next, useTranslation } from "react-i18next";
import type { L, Lang } from "~/data/types";
import en from "./en.json";
import fr from "./fr.json";

export const LANGS: Lang[] = ["fr", "en"];
const STORAGE_KEY = "lang";

// Ressources incluses dans le bundle et init synchrone : le pré-rendu produit
// directement le HTML en français, sans requête réseau.
i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: "fr",
  fallbackLng: "fr",
  supportedLngs: LANGS,
  interpolation: { escapeValue: false },
  initAsync: false,
});

export default i18n;

function readStoredLang(): Lang | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "fr" || v === "en" ? v : null;
  } catch {
    return null;
  }
}

function detectLang(): Lang {
  return navigator.languages?.some((l) => l.toLowerCase().startsWith("fr"))
    ? "fr"
    : navigator.languages?.some((l) => l.toLowerCase().startsWith("en"))
      ? "en"
      : "fr";
}

/**
 * Après l'hydratation (toujours en FR, comme le HTML pré-rendu) :
 * choix mémorisé, sinon détection du navigateur. `<html lang>` suit la langue.
 */
export function useLanguageSync() {
  const { i18n: inst } = useTranslation();

  useEffect(() => {
    const wanted = readStoredLang() ?? detectLang();
    if (wanted !== inst.language) void inst.changeLanguage(wanted);
  }, [inst]);

  useEffect(() => {
    document.documentElement.lang = inst.language;
  }, [inst.language]);
}

export function setLanguage(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // stockage indisponible (navigation privée) : la langue change quand même
  }
  void i18n.changeLanguage(lang);
}

/** Renvoie la traduction d'un texte de contenu `{ fr, en? }` dans la langue active (un texte simple est renvoyé tel quel). */
export function useLocalized() {
  const { i18n: inst } = useTranslation();
  const lang = inst.language as Lang;
  return (text: L | string) => (typeof text === "string" ? text : lang === "en" && text.en ? text.en : text.fr);
}
