// Statut d'une annonce : toujours un badge avec du texte.

export type EtatAnnonce = "publiee" | "cachee" | "brouillon";

export function etatAnnonce(annonce: { publiee: boolean } | null | undefined, loue: boolean): EtatAnnonce {
  if (!annonce?.publiee) return "brouillon";
  return loue ? "cachee" : "publiee";
}

const STYLES: Record<EtatAnnonce, { libelle: string; classe: string }> = {
  publiee: { libelle: "En ligne", classe: "bg-succes-doux text-succes" },
  cachee: { libelle: "Cachée : bien loué", classe: "bg-alerte-doux text-alerte" },
  brouillon: { libelle: "Brouillon", classe: "bg-surface-2 text-texte-doux" },
};

export function BadgeAnnonce({ etat }: { etat: EtatAnnonce }) {
  const s = STYLES[etat];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-[3px] px-2 py-0.5 text-xs font-semibold ring-1 ring-current/25 ring-inset ${s.classe}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {s.libelle}
    </span>
  );
}
