import type { Certification } from "~/data/types";
import { useLocalized } from "~/i18n";

export function CertIcon({ icon }: { icon: Certification["icon"] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icon === "scrum" && (
        // Bouclier validé : certification agile
        <>
          <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {icon === "language" && (
        // Bulles de dialogue : langue
        <>
          <path d="M4 5h11v8H8l-4 3V5Z" />
          <path d="M15 9h5v9l-3-2h-6v-3" />
        </>
      )}
      {icon === "digital" && (
        // Écran : compétences numériques
        <>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </>
      )}
    </svg>
  );
}

/** Badge de certification du Hero : bordure irisée, icône, titre + précision. */
export function CertBadge({ cert }: { cert: Certification & { badge: NonNullable<Certification["badge"]> } }) {
  const l = useLocalized();

  return (
    <div className="holo-ring rounded-2xl p-[1.5px] transition-transform duration-200 hover:-translate-y-0.5">
      <div className="flex items-center gap-3 rounded-[calc(1rem-1.5px)] bg-plum-900 py-2.5 pr-4 pl-2.5">
        <span className="holo-ring flex size-9 shrink-0 items-center justify-center rounded-xl text-plum-950">
          <CertIcon icon={cert.icon} />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="font-display text-sm font-semibold text-white">{l(cert.badge.title)}</span>
          <span className="text-xs text-lavender-200">{l(cert.badge.detail)}</span>
        </span>
      </div>
    </div>
  );
}
