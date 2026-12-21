import { useEffect, useState } from "react";
import { useHydrated } from "~/profile";

const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 2000;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

type Props = {
  /** Les 3 métiers, dans l'ordre de rotation */
  roles: string[];
  /** Métier choisi par le lecteur : la frappe l'écrit puis s'arrête. null = rotation. */
  fixed: string | null;
};

/**
 * Frappe animée des métiers visés.
 * - Le texte animé est caché aux lecteurs d'écran ; ils lisent la version statique.
 * - Le HTML pré-rendu contient les 3 métiers (lisibles par les bots).
 * - prefers-reduced-motion : le métier s'affiche directement, sans frappe ni rotation.
 */
export function RoleTyper({ roles, fixed }: Props) {
  const hydrated = useHydrated();
  const reduced = useReducedMotion();
  const [text, setText] = useState(roles[0]);
  const rolesKey = roles.join("|");

  useEffect(() => {
    if (!hydrated) return;
    if (reduced) {
      setText(fixed ?? roles[0]);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = (ms: number) => new Promise<void>((resolve) => (timer = setTimeout(resolve, ms)));
    const type = async (word: string) => {
      for (let i = 1; i <= word.length && !cancelled; i++) {
        setText(word.slice(0, i));
        await wait(TYPE_MS);
      }
    };
    const erase = async (word: string) => {
      for (let i = word.length - 1; i >= 0 && !cancelled; i--) {
        setText(word.slice(0, i));
        await wait(ERASE_MS);
      }
    };

    void (async () => {
      if (fixed) {
        setText("");
        await type(fixed);
        return;
      }
      let i = 0;
      setText(roles[0]);
      await wait(HOLD_MS);
      while (!cancelled) {
        await erase(roles[i]);
        i = (i + 1) % roles.length;
        await type(roles[i]);
        await wait(HOLD_MS);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // rolesKey remplace `roles` (nouveau tableau à chaque rendu)
  }, [hydrated, reduced, fixed, rolesKey]);

  const showCaret = hydrated && !reduced;

  return (
    <>
      <span aria-hidden="true">
        {text}
        {showCaret && <span className="role-caret" />}
      </span>
      <span className="sr-only">{fixed ?? roles.join(", ")}</span>
    </>
  );
}
