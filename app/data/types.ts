/** Texte bilingue : le français fait foi, l'anglais est optionnel (repli sur le français). */
export type L = { fr: string; en?: string };

export type Lang = "fr" | "en";

export type ProfileId = "po" | "ba" | "pmo";

/** Échelle des niveaux : 1 À consolider, 2 À confirmer, 3 Confirmée, 4 Maîtrisée */
export type Level = 1 | 2 | 3 | 4;

export type Period = "BUT1" | "BUT2" | "BUT3" | "UTT1" | "UTT2" | "UTT3" | "perso";

export type ProjectType = "academique" | "alternance" | "perso";

export type Project = {
  slug: string;
  /** Nom propre non traduit (texte simple) ou titre bilingue */
  title: string | L;
  period: Period;
  /** Dates précises si connues (« sept.–déc. 2023 ») */
  dates?: L;
  type: ProjectType;
  /** Code d'UE à l'UTT (IF14, NF21…) */
  course?: string;
  /** Affiché seulement si confirmé par Hélèna */
  team?: L;
  /** Affichés seulement si confirmés par Hélèna */
  roles: L[];
  profiles: ProfileId[];
  /** Ids de skills.json (filtre « compétences », phase 4) */
  skills?: string[];
  tools?: string[];
  summary: L;
  /** Étude de cas : chaque champ vide n'est pas affiché. Rien d'inventé. */
  caseStudy?: {
    context?: L;
    problem?: L;
    role?: L;
    /** Démarche, étape par étape */
    approach?: L[];
    deliverables?: L[];
    outcome?: L;
    /** Ce que le projet démontre pour un recruteur */
    highlights?: L[];
  };
  /** `background` : couleur dominante du logo (ou sa version claire si le logo s'y perdrait) */
  image?: { src: string; background?: string; alt: L };
  links?: { repo?: string; demo?: string };
  collaborators?: { name: string; url?: string }[];
  /** false = fiche incomplète, exclue du site */
  published: boolean;
};

export type Certification = {
  id: string;
  title: L;
  issuer: string;
  /** "2026-05" ou "2026" */
  date: string;
  /** Lien de vérification : pas de lien affiché s'il manque */
  verifyUrl?: string;
  icon: "scrum" | "language" | "digital";
  /** Présent = affiché en badge dans le Hero */
  badge?: { title: L; detail: L };
};

export type Skill = {
  id: string;
  label: L;
  /** Libellé court, sur une ligne (filtres de /projets) */
  short?: L;
  /** Technos voisines regroupées, affichées entre parenthèses (**texte** = gras) */
  details?: string | L;
  /** Un seul niveau par ligne (1 à 4). Absent = niveau pas encore fourni par Hélèna : pas d'étoiles. */
  level?: Level;
};

export type SkillBlock = {
  id: string;
  title: L;
  tagline: L;
  items: Skill[];
};

/** Qualité + preuve au format STAR condensé (situation + action → résultat). Aucune qualité sans preuve. */
export type SoftSkill = { id: string; title: L; proof: L };

export type TimelineKind = "objectif" | "mobilite" | "formation" | "experience";

export type TimelineEntry = {
  id: string;
  kind: TimelineKind;
  title: L;
  organization?: L;
  /** Texte affiché tel quel : « 2025 – 2028 », « février – juillet 2027 » */
  period: L;
  /** à venir (Erasmus) */
  upcoming?: boolean;
  description?: L;
  /** Mise en avant (« Major de promotion ») */
  distinction?: L;
  /** Points clés (missions d'une expérience, axes d'une formation) : liste dépliable */
  points?: L[];
  tools?: string[];
};

export type Site = {
  name: string;
  email: string;
  links: { linkedin: string; github: string };
  /** Chemins relatifs à public/. Un profil sans CV n'affiche pas de bouton. */
  cv: Partial<Record<ProfileId, string>>;
  /** Sélection éditoriale ordonnée, pas un tri automatique */
  top3: Record<ProfileId, string[]>;
};
