import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { ProfileId } from "~/data/types";

export const PROFILES: ProfileId[] = ["po", "ba", "pmo"];
export const DEFAULT_PROFILE: ProfileId = "po";
const PARAM = "profil";

export function parseProfile(value: string | null): ProfileId | null {
  return value === "po" || value === "ba" || value === "pmo" ? value : null;
}

/** false pendant le pré-rendu et l'hydratation, true ensuite. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/**
 * Profil métier choisi par le lecteur, stocké dans l'URL (?profil=po|ba|pmo).
 * Le HTML pré-rendu ne connaît pas l'URL : on lit le paramètre seulement après
 * l'hydratation, pour que le premier rendu client soit identique au HTML.
 */
export function useProfile() {
  const [params, setParams] = useSearchParams();
  const hydrated = useHydrated();
  const fromUrl = hydrated ? parseProfile(params.get(PARAM)) : null;

  const select = useCallback(
    (profile: ProfileId) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set(PARAM, profile);
          return next;
        },
        { replace: true, preventScrollReset: true },
      ),
    [setParams],
  );

  return { profile: fromUrl ?? DEFAULT_PROFILE, explicit: fromUrl !== null, select };
}

/**
 * Ajoute ?profil=… à un lien interne si le lecteur a choisi un profil.
 * Exception : la liste /projets s'ouvre toujours sur « Tous les profils » (choix d'Hélèna, 21/12/2026).
 */
export function withProfile(to: string, profile: ProfileId | null) {
  if (!profile || to.split(/[?#]/)[0] === "/projets") return to;
  const [path, hash] = to.split("#");
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${PARAM}=${profile}${hash !== undefined ? `#${hash}` : ""}`;
}

/** Version hook : conserve le profil de l'URL courante dans les liens internes. */
export function useProfileLink() {
  const { profile, explicit } = useProfile();
  return useCallback((to: string) => withProfile(to, explicit ? profile : null), [profile, explicit]);
}
