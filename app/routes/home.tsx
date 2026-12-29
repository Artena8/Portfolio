import { Hero } from "~/components/home/Hero";
import { Certifications } from "~/components/home/Certifications";
import { Contact } from "~/components/home/Contact";
import { Journey } from "~/components/home/Journey";
import { Skills } from "~/components/home/Skills";
import { Top3 } from "~/components/home/Top3";
import { useProfile } from "~/profile";
import { personJsonLd, seo } from "~/seo";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  ...seo({
    title: "Hélèna Chevalier",
    description:
      "Portfolio d'Hélèna Chevalier, étudiante ingénieure ISI à l'UTT, certifiée PSPO I : stage de fin d'études de 6 mois dès septembre 2027 en conduite du changement, Product Owner, AMOA ou PMO.",
    path: "/",
    type: "profile",
  }),
  personJsonLd(),
];

// Accueil : Hero, Top 3, Parcours, Compétences, Certifications et qualités, Contact.
export default function Home() {
  const { profile, explicit, select } = useProfile();

  return (
    <>
      <Hero profile={profile} explicit={explicit} />
      <Top3 profile={profile} onSelect={select} />
      <Journey />
      <Skills />
      <Certifications />
      <Contact profile={profile} />
    </>
  );
}
