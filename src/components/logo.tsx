// Le symbole Loyo : un L qui dessine le cadre d'une porte, et le trou de serrure.
// Une seule couleur (l'accent), lisible dès 16 px.
const CHEMIN_L =
  "M8 4h3a2 2 0 0 1 2 2v15h11a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z";
const CHEMIN_SERRURE =
  "M21 6.9a3.6 3.6 0 0 1 1.4 6.92V16.3a1.4 1.4 0 0 1-2.8 0v-2.48A3.6 3.6 0 0 1 21 6.9Z";

export function SymboleLoyo({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`fill-accent ${className}`}>
      <path d={CHEMIN_L} />
      <path d={CHEMIN_SERRURE} />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <SymboleLoyo className="size-7" />
      <span className="text-lg font-semibold tracking-tight text-texte">Loyo</span>
    </span>
  );
}
