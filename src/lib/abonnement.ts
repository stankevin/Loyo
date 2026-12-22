import { plans } from "@/config/site";

// L'abonnement d'une agence, vu par l'admin. Fonctions pures : utilisables partout.

export type EtatAbonnement = "essai" | "actif" | "expire_bientot" | "expire" | "inactif" | "suspendu";

export const ETATS: { cle: EtatAbonnement; libelle: string; classe: string }[] = [
  { cle: "essai", libelle: "Essai", classe: "bg-accent-doux text-accent" },
  { cle: "actif", libelle: "Actif", classe: "bg-succes-doux text-succes" },
  { cle: "expire_bientot", libelle: "Expire bientôt", classe: "bg-alerte-doux text-alerte" },
  { cle: "expire", libelle: "Expiré", classe: "bg-danger-doux text-danger" },
  { cle: "inactif", libelle: "Inactif", classe: "bg-surface-2 text-texte-doux" },
  { cle: "suspendu", libelle: "Suspendu", classe: "bg-danger-doux text-danger" },
];

export const LIBELLES_ETAT = Object.fromEntries(ETATS.map((e) => [e.cle, e.libelle])) as Record<EtatAbonnement, string>;

/** Le plan payant et son prix : celui du site public (src/config/site.ts). */
export const PRIX_PLAN = { pro: { nom: plans.pro.nom, montant: plans.pro.prixMensuel, devise: "USD" as const } };
export const LIBELLES_PLAN: Record<string, string> = { gratuit: "Découverte", pro: "Agence" };
export const ALERTE_JOURS = 7;

/** Nombre de jours entre deux dates « AAAA-MM-JJ » (b − a). */
export function joursEntre(a: string, b: string): number {
  return Math.round((Date.parse(`${b.slice(0, 10)}T00:00:00Z`) - Date.parse(`${a.slice(0, 10)}T00:00:00Z`)) / 86_400_000);
}

export function etatAbonnement(
  a: { plan: string; statut: string; fin: string | null },
  aujourdhui: string,
): EtatAbonnement {
  if (a.statut === "suspendu") return "suspendu";
  if (a.plan !== "pro" || !a.fin) return "inactif";
  const reste = joursEntre(aujourdhui, a.fin);
  if (reste < 0) return "expire";
  if (a.statut === "essai") return "essai";
  if (reste <= ALERTE_JOURS) return "expire_bientot";
  return "actif";
}

/** Payant = abonnement payé en cours (pas l'essai). */
export function estPayant(etat: EtatAbonnement): boolean {
  return etat === "actif" || etat === "expire_bientot";
}

const nombre2 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const nombre0 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 49 → « 49 $ » ; 15000 en XOF → « 15 000 FCFA ». */
export function formaterArgent(montant: number, devise: string): string {
  if (devise === "XOF") return `${nombre0.format(Math.round(montant))}\u00a0FCFA`;
  return `${nombre2.format(montant)}\u00a0$`;
}

const dateAn = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dateHeure = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

/** « 2026-12-17 » ou un horodatage → « 17 déc. 2026 ». */
export function formaterJour(iso: string | null | undefined): string {
  if (!iso) return "—";
  return dateAn.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso));
}

/** Horodatage → « 17 déc. 2026, 14:05 » (heure GMT, celle d'Abidjan et de Ouagadougou). */
export function formaterMoment(iso: string | null | undefined): string {
  if (!iso) return "—";
  return dateHeure.format(new Date(iso));
}

/** « il y a 2 h », « il y a 3 j », « jamais ». */
export function ilYa(iso: string | null | undefined, maintenant: number): string {
  if (!iso) return "Jamais";
  const s = Math.max(0, Math.round((maintenant - Date.parse(iso)) / 1000));
  if (s < 60) return "À l'instant";
  const m = Math.round(s / 60);
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `Il y a ${h} h`;
  const j = Math.round(h / 24);
  if (j < 31) return `Il y a ${j} j`;
  const mo = Math.round(j / 30);
  if (mo < 12) return `Il y a ${mo} mois`;
  return `Il y a ${Math.round(mo / 12)} an${mo >= 24 ? "s" : ""}`;
}

/** La dernière trace de vie d'un compte : page ouverte ou connexion. */
export function derniereTrace(u: { derniere_activite: string | null; derniere_connexion: string | null }): string | null {
  const a = u.derniere_activite ? Date.parse(u.derniere_activite) : 0;
  const c = u.derniere_connexion ? Date.parse(u.derniere_connexion) : 0;
  if (!a && !c) return null;
  return a >= c ? u.derniere_activite : u.derniere_connexion;
}

export const LIBELLES_ACTION: Record<string, string> = {
  activer: "Activation",
  prolonger: "Prolongation",
  changer_plan: "Changement de plan",
  suspendre: "Suspension",
};

export const LIBELLES_STATUT_PAIEMENT: Record<string, { libelle: string; classe: string }> = {
  valide: { libelle: "Validé", classe: "bg-succes-doux text-succes" },
  a_verifier: { libelle: "À vérifier", classe: "bg-alerte-doux text-alerte" },
  rembourse: { libelle: "Remboursé", classe: "bg-surface-2 text-texte-doux" },
};
