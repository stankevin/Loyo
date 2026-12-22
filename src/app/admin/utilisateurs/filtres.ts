import { derniereTrace, etatAbonnement, type EtatAbonnement } from "@/lib/abonnement";
import type { LigneUtilisateur } from "@/lib/admin";

export const PAR_PAGE = 25;
export const TRIS = {
  inscription: "Date d'inscription",
  connexion: "Dernière connexion",
  nom: "Nom",
  biens: "Nombre de biens",
} as const;
export type Tri = keyof typeof TRIS;

export type Filtres = { q: string; etat: EtatAbonnement | ""; plan: "gratuit" | "pro" | ""; tri: Tri; sens: "asc" | "desc"; page: number };

function un(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

export function lireFiltres(sp: Record<string, string | string[] | undefined>): Filtres {
  const etat = un(sp.etat);
  const plan = un(sp.plan);
  const tri = un(sp.tri);
  const page = Number(un(sp.page));
  return {
    q: un(sp.q).slice(0, 80),
    etat: (["essai", "actif", "expire_bientot", "expire", "inactif", "suspendu"].includes(etat) ? etat : "") as Filtres["etat"],
    plan: plan === "gratuit" || plan === "pro" ? plan : "",
    tri: tri in TRIS ? (tri as Tri) : "inscription",
    sens: un(sp.sens) === "asc" ? "asc" : "desc",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export type LigneAvecEtat = LigneUtilisateur & { etat: EtatAbonnement; trace: string | null };

/** Recherche (nom, e-mail, téléphone), filtres et tri : la liste complète filtrée, sans pagination. */
export function filtrer(lignes: LigneUtilisateur[], f: Filtres, jour: string): LigneAvecEtat[] {
  const q = f.q.toLowerCase().replace(/\s+/g, "");
  const res = lignes
    .map((u) => ({ ...u, etat: etatAbonnement(u, jour), trace: derniereTrace(u) }))
    .filter((u) => {
      if (f.etat && u.etat !== f.etat) return false;
      if (f.plan && u.plan !== f.plan) return false;
      if (!q) return true;
      return (
        u.nom_agence.toLowerCase().replace(/\s+/g, "").includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.telephone ?? "").includes(q.replace(/^00/, "+"))
      );
    });
  const signe = f.sens === "asc" ? 1 : -1;
  res.sort((a, b) => {
    switch (f.tri) {
      case "nom":
        return signe * a.nom_agence.localeCompare(b.nom_agence, "fr");
      case "biens":
        return signe * (a.nb_biens - b.nb_biens);
      case "connexion":
        return signe * ((a.trace ? Date.parse(a.trace) : 0) - (b.trace ? Date.parse(b.trace) : 0));
      default:
        return signe * (Date.parse(a.inscrit_le) - Date.parse(b.inscrit_le));
    }
  });
  return res;
}

export function versRecherche(f: Partial<Filtres>): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.etat) p.set("etat", f.etat);
  if (f.plan) p.set("plan", f.plan);
  if (f.tri && f.tri !== "inscription") p.set("tri", f.tri);
  if (f.sens && f.sens !== "desc") p.set("sens", f.sens);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
