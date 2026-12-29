import { Fragment } from "react";
import { projects } from "~/data";

/** Projets en ligne : leur nom devient un lien partout où ce composant affiche un texte. */
const online = projects.flatMap((p) => (typeof p.title === "string" && p.links?.demo ? [{ name: p.title, href: p.links.demo }] : []));

/** Lien discret (même style que le texte autour), souligné au survol et au clavier. */
export function ProjectMentions({ text }: { text: string }) {
  return online.reduce<React.ReactNode[]>(
    (nodes, { name, href }) =>
      nodes.flatMap((node) =>
        typeof node !== "string"
          ? [node]
          : node.split(name).flatMap((part, i) =>
              i === 0
                ? [part]
                : [
                    <a key={`${name}-${i}`} href={href} target="_blank" rel="noopener noreferrer" className="text-inherit no-underline hover:underline focus-visible:underline">
                      {name}
                    </a>,
                    part,
                  ],
            ),
      ),
    [text],
  ).map((node, i) => <Fragment key={i}>{node}</Fragment>);
}
