import { Link } from "react-router";
import { seo } from "~/seo";
import type { Route } from "./+types/mentions-legales";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Mentions légales | Hélèna Chevalier",
    description: "Mentions légales du portfolio d'Hélèna Chevalier : éditrice, hébergement, propriété intellectuelle et données personnelles.",
    path: "/mentions-legales",
    noindex: true,
  });

export default function MentionsLegales() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-10 py-16">
      <h1 className="mb-8 text-center text-3xl font-display font-bold text-plum-800">Mentions légales</h1>

      <div className="space-y-2 glass rounded-2xl p-6 sm:p-10 [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:font-display [&_h2]:text-plum-800 [&_p]:text-ink-muted">
        <h2>Identité de l'éditrice</h2>
        <p><strong>Nom :</strong> Hélèna Chevalier</p>
        <p><strong>Statut :</strong> Étudiante en informatique et systèmes d'information à l'Université de Technologie de Troyes (UTT)</p>

        <h2>Hébergement</h2>
        <p><strong>Hébergeur :</strong> GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA)</p>
        <p><strong>Site web :</strong> <a href="https://pages.github.com/" className="text-plum-600 underline">pages.github.com</a></p>

        <h2>Propriété intellectuelle</h2>
        <p>Le contenu de ce portfolio (textes, images, logos et autres éléments visuels) est la propriété d'Hélèna Chevalier, sauf mention contraire.</p>
        <p>Les icônes proviennent de <a className="underline" href="https://icons8.com/icons" target="_blank" rel="noopener noreferrer">Icons8</a>.</p>
        <p>Ce site utilise React, React Router, Vite et Tailwind CSS, sous licences open source.</p>

        <h2>Données personnelles</h2>
        <p>Ce site ne collecte aucune donnée personnelle et n'utilise aucun cookie ni outil de suivi.</p>

        <h2>Responsabilité</h2>
        <p>Le contenu de ce site est fourni à titre informatif. Les liens vers des sites externes sont fournis par commodité ; l'éditrice ne peut être tenue responsable de leur contenu.</p>
      </div>

      <p className="mt-8 text-center">
        <Link to="/" className="font-semibold text-plum-600 underline">Retour à l'accueil</Link>
      </p>
    </div>
  );
}
