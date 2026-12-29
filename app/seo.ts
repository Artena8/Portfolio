import { site } from "~/data";

/** Adresse publique du site (GitHub Pages). */
export const SITE_URL = "https://artena8.github.io/Portfolio";
/** Image d'aperçu (LinkedIn, messageries) : 1200 × 630, dans public/. */
const OG_IMAGE = `${SITE_URL}/og-image.png`;

type SeoInput = {
  title: string;
  description: string;
  /** Chemin de la page, sans le préfixe /Portfolio (ex. « / », « /projets/chillzone ») */
  path: string;
  noindex?: boolean;
  type?: "website" | "profile" | "article";
};

/**
 * Balises d'une page : titre unique, description, URL canonique,
 * Open Graph (aperçu LinkedIn) et carte Twitter.
 */
export function seo({ title, description, path, noindex, type = "website" }: SeoInput) {
  const url = `${SITE_URL}${path === "/" ? "/" : `${path}/`}`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
    { property: "og:type", content: type },
    { property: "og:site_name", content: site.name },
    { property: "og:locale", content: "fr_FR" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: OG_IMAGE },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: `${site.name}, stage de fin d'études Product Owner, AMOA / Conduite du changement, PMO` },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

/** Données structurées « Person » (schema.org) : lues par Google, LinkedIn et les outils RH. */
export function personJsonLd() {
  return {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "Person",
      name: site.name,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/img/helena-chevalier.jpg`,
      email: `mailto:${site.email}`,
      jobTitle: "Étudiante ingénieure en informatique et systèmes d'information",
      description:
        "Recherche un stage de fin d'études de 6 mois à partir de septembre 2027 : Product Owner, AMOA / Conduite du changement, PMO / Chef de projet SI.",
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "IUT de Marne-la-Vallée, Université Gustave Eiffel" },
        { "@type": "CollegeOrUniversity", name: "Université de Technologie de Troyes (UTT)" },
      ],
      hasCredential: [
        { "@type": "EducationalOccupationalCredential", name: "Professional Scrum Product Owner I (PSPO I)", recognizedBy: { "@type": "Organization", name: "Scrum.org" } },
        { "@type": "EducationalOccupationalCredential", name: "Linguaskill Business : anglais C2 en compréhension orale et écrite", recognizedBy: { "@type": "Organization", name: "Cambridge English" } },
      ],
      knowsAbout: ["Product Owner", "Business analysis", "AMOA", "Conduite du changement", "PMO", "Scrum", "Recueil des besoins", "Modélisation UML", "Gestion de projet SI"],
      sameAs: [site.links.linkedin, site.links.github],
    },
  };
}
