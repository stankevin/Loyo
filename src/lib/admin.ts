import "server-only";
import { notFound } from "next/navigation";
import { exigerUtilisateur } from "@/lib/auth";
import type { Client } from "@/lib/donnees";

/**
 * Porte de l'espace admin. À appeler en premier dans chaque page admin.
 * Pas connecté : /connexion. Connecté sans être admin : 404 (on ne révèle
 * pas que /admin existe). La base revérifie de son côté : chaque fonction
 * admin_… commence par exiger_admin().
 */
export async function exigerAdmin() {
  const { supabase, utilisateur } = await exigerUtilisateur();
  if (!(await estAdmin(supabase))) notFound();
  return { supabase, utilisateur };
}

export async function estAdmin(supabase: Client): Promise<boolean> {
  const { data, error } = await supabase.rpc("est_admin");
  return !error && data === true;
}

export type LigneUtilisateur = {
  user_id: string;
  email: string;
  nom_agence: string;
  telephone: string | null;
  inscrit_le: string;
  derniere_connexion: string | null;
  derniere_activite: string | null;
  plan: string;
  statut: string;
  debut: string | null;
  fin: string | null;
  nb_biens: number;
  nb_baux_actifs: number;
  nb_locataires: number;
  nb_annonces_en_ligne: number;
  est_admin: boolean;
};

/** Toutes les agences (la fonction refuse si l'appelant n'est pas admin). */
export async function lireUtilisateurs(supabase: Client): Promise<LigneUtilisateur[]> {
  const { data, error } = await supabase.rpc("admin_utilisateurs", {});
  if (error) throw new Error("Lecture des comptes impossible.");
  return data ?? [];
}

export async function lireUtilisateur(supabase: Client, id: string): Promise<LigneUtilisateur | null> {
  const { data, error } = await supabase.rpc("admin_utilisateurs", { p_user: id });
  if (error) throw new Error("Lecture du compte impossible.");
  return data?.[0] ?? null;
}

export async function lirePaiements(supabase: Client, userId?: string) {
  let requete = supabase
    .from("paiements_abonnement")
    .select("id, user_id, agence, montant, devise, fournisseur, reference, statut, jours, paye_le")
    .order("paye_le", { ascending: false })
    .limit(500);
  if (userId) requete = requete.eq("user_id", userId);
  const { data, error } = await requete;
  if (error) throw new Error("Lecture des paiements impossible.");
  return data ?? [];
}

export async function lireJournal(supabase: Client, { cible, action, limite = 200 }: { cible?: string; action?: string; limite?: number } = {}) {
  let requete = supabase
    .from("journal_admin")
    .select("id, admin_id, action, cible, details, created_at")
    .order("created_at", { ascending: false })
    .limit(limite);
  if (cible) requete = requete.eq("cible", cible);
  if (action) requete = requete.eq("action", action);
  const { data, error } = await requete;
  if (error) throw new Error("Lecture du journal impossible.");
  return data ?? [];
}
