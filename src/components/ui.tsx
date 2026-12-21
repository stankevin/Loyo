import type { ReactNode } from "react";
import type { Statut } from "@/lib/types";

// Classes partagées. Zones tactiles : min-h-11 = 44 px.
export const cls = {
  principal:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-sur-accent transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
  secondaire:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-bordure-forte bg-surface px-4 text-sm font-medium text-texte transition-colors hover:bg-surface-2 disabled:opacity-60",
  danger:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-danger/40 bg-surface px-4 text-sm font-medium text-danger transition-colors hover:bg-danger-doux disabled:opacity-60",
  lien: "font-medium text-accent underline-offset-4 hover:underline",
  champ:
    "min-h-11 w-full rounded-lg border border-bordure-forte bg-surface px-3 text-base text-texte placeholder:text-texte-doux/70",
  libelle: "mb-1 block text-sm font-medium text-texte",
  aide: "mt-1 text-xs text-texte-doux",
  carte: "rounded-xl border border-bordure bg-surface",
};

const STATUTS: Record<Statut | "vacant", { libelle: string; classe: string }> = {
  payee: { libelle: "Payé", classe: "bg-succes-doux text-succes" },
  partielle: { libelle: "Partiel", classe: "bg-alerte-doux text-alerte" },
  en_retard: { libelle: "En retard", classe: "bg-danger-doux text-danger" },
  a_venir: { libelle: "À venir", classe: "bg-surface-2 text-texte-doux" },
  vacant: { libelle: "Vacant", classe: "bg-surface-2 text-texte-doux" },
};

/** Un statut se lit au texte, pas seulement à la couleur. */
export function BadgeStatut({ statut }: { statut: string | null | undefined }) {
  const s = STATUTS[(statut ?? "a_venir") as Statut] ?? STATUTS.a_venir;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.classe}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {s.libelle}
    </span>
  );
}

export function Champ({
  libelle,
  aide,
  children,
}: {
  libelle: string;
  aide?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className={cls.libelle}>{libelle}</span>
      {children}
      {aide ? <span className={cls.aide + " block"}>{aide}</span> : null}
    </label>
  );
}

export function EnTete({
  titre,
  sousTitre,
  actions,
}: {
  titre: string;
  sousTitre?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{titre}</h1>
        {sousTitre ? <p className="mt-1 text-sm text-texte-doux">{sousTitre}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Squelette({ lignes = 4 }: { lignes?: number }) {
  return (
    <div aria-busy="true" aria-label="Chargement" className="space-y-3">
      <div className="h-7 w-48 rounded bg-surface-2" />
      {Array.from({ length: lignes }, (_, i) => (
        <div key={i} className="h-14 rounded-xl bg-surface-2" />
      ))}
    </div>
  );
}

export function Vide({ titre, texte, actions }: { titre: string; texte: string; actions?: ReactNode }) {
  return (
    <div className={`${cls.carte} px-5 py-10 text-center`}>
      <p className="font-medium">{titre}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-texte-doux">{texte}</p>
      {actions ? <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div> : null}
    </div>
  );
}
