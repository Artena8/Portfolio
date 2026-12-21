/** Flèche décorative (ignorée par les lecteurs d'écran), suit la couleur du texte. */
export function Arrow({ direction = "right" }: { direction?: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`inline-block size-4 align-[-0.15em] ${direction === "left" ? "mr-1.5 rotate-180" : "ml-1.5"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 8h12M9 3l5 5-5 5" />
    </svg>
  );
}
