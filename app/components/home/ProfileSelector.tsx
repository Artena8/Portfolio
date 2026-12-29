import { useTranslation } from "react-i18next";
import type { ProfileId } from "~/data/types";
import { PROFILES } from "~/profile";

type Props = {
  value: ProfileId;
  onChange: (profile: ProfileId) => void;
  /** id de la zone mise à jour (les cartes du Top 3) */
  controls: string;
  /** id du titre qui nomme le groupe (« Vous recrutez pour un poste de… ») */
  labelledBy: string;
};

/** Contrôle segmenté : 3 boutons à bascule (aria-pressed), un seul profil actif. */
export function ProfileSelector({ value, onChange, controls, labelledBy }: Props) {
  const { t } = useTranslation();

  return (
    <div role="group" aria-labelledby={labelledBy} className="glass flex flex-col gap-1 rounded-2xl p-1.5 md:flex-row">
      {PROFILES.map((profile) => {
        const active = profile === value;
        return (
          <button
            key={profile}
            type="button"
            aria-pressed={active}
            aria-controls={controls}
            onClick={() => onChange(profile)}
            className={`min-h-11 flex-auto rounded-xl px-3 whitespace-nowrap lg:px-6 font-display text-sm font-semibold transition-colors ${
              active ? "bg-plum-800 text-white shadow-md" : "text-plum-800 hover:bg-lavender-100"
            }`}
          >
            {t(`profiles.${profile}`)}
          </button>
        );
      })}
    </div>
  );
}
