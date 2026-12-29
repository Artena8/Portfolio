import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { SocialIcon } from "~/components/ui/SocialIcon";
import { Arrow } from "~/components/ui/Arrow";
import { ScrollHint } from "~/components/ui/ScrollHint";
import { site, timeline } from "~/data";
import type { TimelineEntry, TimelineKind } from "~/data/types";
import { useLocalized } from "~/i18n";

/** Au-delà de cette longueur, la description passe dans le bloc dépliable. */
const SHORT_TEXT = 140;

function KindIcon({ kind }: { kind: TimelineKind }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {kind === "formation" && (
        <>
          <path d="m2 9 10-5 10 5-10 5L2 9Z" />
          <path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" />
        </>
      )}
      {kind === "experience" && (
        <>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
        </>
      )}
      {kind === "mobilite" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />
        </>
      )}
      {kind === "objectif" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1" />
        </>
      )}
    </svg>
  );
}

/** Carte d'appel en tête de frise : le stage recherché. */
function InternshipCard({ entry }: { entry: TimelineEntry }) {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <div className="holo-ring h-full rounded-2xl p-0.5">
      <div className="on-dark flex h-full flex-col gap-3 rounded-[calc(1rem-2px)] bg-plum-950 p-5 text-white">
        <span className="self-start rounded-full bg-lavender-300 px-2.5 py-0.5 text-xs font-bold tracking-wide text-plum-950 uppercase">
          {t("journey.open")}
        </span>
        <p className="text-sm text-lavender-200">{l(entry.period)}</p>
        <h3 className="font-display text-lg leading-snug font-bold">
          {l(entry.title)}
          <span className="block text-lavender-300">{t("journey.yourCompany")}</span>
        </h3>
        <a
          href={`mailto:${site.email}`}
          className="mt-auto inline-flex items-center gap-2 self-start rounded-lg bg-lavender-300 px-4 py-2.5 font-display text-xs font-semibold tracking-wide text-plum-950 uppercase hover:bg-lavender-100"
        >
          <SocialIcon name="mail" />
          {t("hero.contact")}
        </a>
      </div>
    </div>
  );
}

function EntryCard({ entry }: { entry: TimelineEntry }) {
  const { t } = useTranslation();
  const l = useLocalized();
  const description = entry.description ? l(entry.description) : null;
  const shortDescription = description && description.length <= SHORT_TEXT ? description : null;
  const longDescription = description && !shortDescription ? description : null;
  const list = entry.points;
  const hasDetails = Boolean(longDescription || list || entry.tools);

  return (
    <article className="glass flex h-full flex-col gap-2 rounded-2xl p-5">
      <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
        <span className="sr-only">{t(`journey.kinds.${entry.kind}`)}, </span>
        <time>{l(entry.period)}</time>
        {entry.upcoming && (
          <span className="rounded-full bg-lavender-100 px-2 py-0.5 text-xs font-semibold text-plum-800">{t("journey.upcoming")}</span>
        )}
      </p>
      <h3 className="font-display text-base leading-snug font-semibold text-plum-800">{l(entry.title)}</h3>
      {entry.organization && <p className="text-sm font-medium text-ink">{l(entry.organization)}</p>}
      {entry.distinction && (
        <p className="self-start rounded-md bg-plum-800 px-2.5 py-0.5 text-xs font-semibold text-white">{l(entry.distinction)}</p>
      )}
      {shortDescription && <p className="text-sm text-ink-muted">{shortDescription}</p>}

      {hasDetails && (
        <details className="group mt-auto pt-1">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-plum-600 [&::-webkit-details-marker]:hidden">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 transition-transform group-open:rotate-90" fill="currentColor">
              <path d="M5 3l6 5-6 5V3Z" />
            </svg>
            {list ? t("journey.points", { count: list.length }) : t("journey.details")}
          </summary>
          <div className="flex flex-col gap-2 pt-1 text-sm">
            {longDescription && <p className="text-ink-muted">{longDescription}</p>}
            {list && (
              <ul className="flex list-disc flex-col gap-1.5 pl-4 marker:text-plum-600">
                {list.map((m) => (
                  <li key={m.fr}>{l(m)}</li>
                ))}
              </ul>
            )}
            {entry.tools && (
              <p className="text-ink-muted">
                <span className="font-medium">{t("journey.environment")}</span> {entry.tools.join(", ")}
              </p>
            )}
          </div>
        </details>
      )}
    </article>
  );
}

/**
 * Frise chronologique horizontale : du passé (gauche) vers l'avenir (droite).
 * La ligne irisée se termine par une flèche vers la carte du stage recherché.
 */
export function Journey() {
  const { t } = useTranslation();
  const track = useRef<HTMLDivElement>(null);

  // Écran étroit (frise qui défile) : on ouvre sur l'étape la plus récente, le stage.
  useEffect(() => {
    const el = track.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth;
  }, []);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="parcours" aria-labelledby="parcours-title" className="py-16">
      <div className="page-container">
        <div className="flex items-end justify-between gap-4">
          <h2 id="parcours-title" className="font-display text-3xl font-bold text-plum-800 sm:text-4xl">
            {t("journey.title")}
          </h2>
          {/* Flèches utiles seulement quand la frise déborde (sous 1280 px) */}
          <div className="hidden gap-2 sm:flex xl:hidden">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label={t("journey.previous")}
              aria-controls="parcours-frise"
              className="glass flex size-11 items-center justify-center rounded-full text-plum-800 hover:bg-white"
            >
              <Arrow direction="left" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label={t("journey.next")}
              aria-controls="parcours-frise"
              className="glass flex size-11 items-center justify-center rounded-full text-plum-800 hover:bg-white"
            >
              <Arrow />
            </button>
          </div>
        </div>

        {/* Zone défilante : focusable pour le défilement au clavier (flèches) */}
        <div
          id="parcours-frise"
          ref={track}
          role="region"
          aria-label={t("journey.trackLabel")}
          tabIndex={0}
          className="mt-8 snap-x snap-mandatory overflow-x-auto scroll-smooth pb-4 motion-reduce:scroll-auto xl:overflow-visible"
        >
          {/* Grand écran : les 6 étapes sur une ligne. Plus étroit : défilement horizontal. */}
          <ol className="flex w-max items-start gap-4 xl:grid xl:w-full xl:grid-cols-6">
            {timeline.map((entry, i) => (
              <li key={entry.id} className="relative flex w-66 shrink-0 snap-start flex-col pt-12 xl:w-auto">
                {/* Segment de ligne irisée vers l'étape suivante ; le dernier se termine en flèche */}
                {i < timeline.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`holo-line-x absolute top-[1.1rem] left-5 h-1 rounded-full ${
                      i === timeline.length - 2 ? "w-[calc(100%-1.5rem)]" : "w-[calc(100%+1rem)]"
                    }`}
                  >
                    {i === timeline.length - 2 && (
                      <svg viewBox="0 0 12 14" className="absolute top-1/2 -right-2.5 h-3.5 w-3 -translate-y-1/2 fill-lavender-300">
                        <path d="M0 0 12 7 0 14Z" />
                      </svg>
                    )}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-0 flex size-10 items-center justify-center rounded-full ring-4 ring-lavender-50 ${
                    entry.kind === "objectif" ? "holo-ring text-plum-950" : "bg-plum-800 text-white"
                  }`}
                >
                  <KindIcon kind={entry.kind} />
                </span>
                {entry.kind === "objectif" ? <InternshipCard entry={entry} /> : <EntryCard entry={entry} />}
              </li>
            ))}
          </ol>
        </div>

        <ScrollHint href="#competences" />
      </div>
    </section>
  );
}
