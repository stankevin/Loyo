import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ETATS, LIBELLES_PLAN, LIBELLES_STATUT_PAIEMENT, formaterArgent, formaterJour, type EtatAbonnement } from "@/lib/abonnement";
import { cls } from "@/components/ui";

export const ICONE = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const;

function Badge({ libelle, classe }: { libelle: string; classe: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[3px] px-2 py-0.5 text-xs font-semibold ring-1 ring-current/25 ring-inset ${classe}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {libelle}
    </span>
  );
}

export function BadgeEtat({ etat }: { etat: EtatAbonnement }) {
  const e = ETATS.find((x) => x.cle === etat) ?? ETATS[4];
  return <Badge libelle={e.libelle} classe={e.classe} />;
}

export function BadgePaiement({ statut }: { statut: string }) {
  const s = LIBELLES_STATUT_PAIEMENT[statut] ?? LIBELLES_STATUT_PAIEMENT.valide;
  return <Badge libelle={s.libelle} classe={s.classe} />;
}

/** Une case chiffre : libellé + icône, valeur en chiffres tabulaires, détail (variation). */
export function CaseChiffre({
  libelle,
  valeur,
  detail,
  Icone,
}: {
  libelle: string;
  valeur: string;
  detail: ReactNode;
  Icone: LucideIcon;
}) {
  return (
    <div className="bg-surface px-4 py-4">
      <dt className="flex items-center justify-between gap-2 text-sm text-texte-doux">
        {libelle}
        <Icone {...ICONE} className="text-accent" />
      </dt>
      <dd className="chiffres mt-1.5 text-2xl font-extrabold tracking-tight">{valeur}</dd>
      <dd className="mt-1 text-xs text-texte-doux">{detail}</dd>
    </div>
  );
}

export function Panneau({ titre, action, children, className = "" }: { titre: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-label={titre} className={`${cls.carte} ${className}`}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-bordure px-4 py-2">
        <h2 className="text-base font-bold">{titre}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** État vide d'un panneau : une phrase utile et, si possible, l'action suivante. */
export function VidePanneau({ children }: { children: ReactNode }) {
  return <p className="px-4 py-6 text-sm text-texte-doux">{children}</p>;
}

export function SqueletteAdmin({ cases = 4, lignes = 6 }: { cases?: number; lignes?: number }) {
  return (
    <div aria-busy="true" aria-label="Chargement" className="space-y-5">
      <div className="h-8 w-56 animate-pulse rounded bg-surface-2" />
      {cases ? (
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-bordure bg-bordure lg:grid-cols-4">
          {Array.from({ length: cases }, (_, i) => (
            <div key={i} className="h-28 animate-pulse bg-surface" />
          ))}
        </div>
      ) : null}
      <div className="space-y-2 rounded-lg border border-bordure bg-surface p-4">
        {Array.from({ length: lignes }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-surface-2" />
        ))}
      </div>
    </div>
  );
}

/** Le détail lisible d'une ligne du journal. */
export function DetailsJournal({ details }: { details: unknown }) {
  const d = (details && typeof details === "object" ? details : {}) as Record<string, unknown>;
  const morceaux: string[] = [];
  if (d.reference) morceaux.push(`réf. ${d.reference}`);
  if (d.montant) morceaux.push(formaterArgent(Number(d.montant), String(d.devise ?? "USD")));
  if (d.jours) morceaux.push(`+${d.jours} jours`);
  if (d.fin) morceaux.push(`jusqu'au ${formaterJour(String(d.fin))}`);
  if (d.apres) morceaux.push(`${LIBELLES_PLAN[String(d.avant)] ?? "—"} → ${LIBELLES_PLAN[String(d.apres)] ?? d.apres}`);
  if (d.motif) morceaux.push(`motif : ${d.motif}`);
  return morceaux.length ? <span className="mt-0.5 block text-xs text-texte-doux">{morceaux.join(", ")}</span> : null;
}
