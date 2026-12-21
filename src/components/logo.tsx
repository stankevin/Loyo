// Le symbole Loyo : un carré vert arrondi, et dedans un L qui dessine le cadre
// d'une porte avec son trou de serrure. Lisible dès 16 px.
const CHEMIN_L =
  "M8 4h3a2 2 0 0 1 2 2v15h11a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z";
const CHEMIN_SERRURE =
  "M21 6.9a3.6 3.6 0 0 1 1.4 6.92V16.3a1.4 1.4 0 0 1-2.8 0v-2.48A3.6 3.6 0 0 1 21 6.9Z";

export function SymboleLoyo({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="40" height="40" rx="11" className="fill-accent" />
      <g transform="translate(5 5) scale(0.94)" className="fill-sur-accent">
        <path d={CHEMIN_L} />
        <path d={CHEMIN_SERRURE} />
      </g>
    </svg>
  );
}

export function Logo({ className = "", ville = false }: { className?: string; ville?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <SymboleLoyo className="size-9" />
      <span className="font-titre text-xl font-semibold tracking-tight text-texte">Loyo</span>
      {ville ? (
        <span className="hidden rounded-full bg-alerte-doux px-2 py-0.5 text-xs font-medium text-alerte sm:inline">
          Abidjan
        </span>
      ) : null}
    </span>
  );
}
