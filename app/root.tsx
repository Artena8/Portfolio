import { useTranslation } from "react-i18next";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { SiteFooter } from "./components/layout/SiteFooter";
import { SiteHeader } from "./components/layout/SiteHeader";
import { SkipLink } from "./components/layout/SkipLink";
import { useLanguageSync } from "./i18n";
// Polices hébergées avec le site (plus de requête vers Google Fonts : affichage plus rapide, aucun traceur tiers)
import "@fontsource-variable/lexend/wght.css";
import "@fontsource-variable/red-hat-text/wght.css";
// Préchargement des fichiers latins : les polices sont là dès le premier affichage (pas de recomposition du texte)
import lexendLatin from "@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2?url";
import redHatLatin from "@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2?url";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preload", href: lexendLatin, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "preload", href: redHatLatin, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "icon", type: "image/png", sizes: "32x32", href: `${import.meta.env.BASE_URL}favicon-32.png` },
  { rel: "apple-touch-icon", href: `${import.meta.env.BASE_URL}apple-touch-icon.png` },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-screen flex-col">
        <SkipLink />
        <SiteHeader />
        <main id="contenu" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useLanguageSync();
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const { t } = useTranslation();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  let details = notFound ? t("notFound.text") : t("error.text");
  if (import.meta.env.DEV && error instanceof Error) details = error.message;

  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-bold text-plum-800">
        {notFound ? t("notFound.title") : t("error.title")}
      </h1>
      <p className="mt-4">{details}</p>
      <Link to="/" className="mt-8 inline-block font-semibold text-plum-600 underline">
        {t("notFound.back")}
      </Link>
    </div>
  );
}
