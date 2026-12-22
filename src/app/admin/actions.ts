"use server";

import { revalidatePath } from "next/cache";
import { exigerUtilisateur } from "@/lib/auth";
import { estAdmin } from "@/lib/admin";
import { formaterJour } from "@/lib/abonnement";
import { ErreurSaisie, identifiant, messageErreurBase, type Etat } from "@/lib/validation";

// Chaque action : 1. session, 2. est_admin() revérifié ici, 3. la base
// revérifie (exiger_admin) et note l'action dans journal_admin.

const REFUS: Etat = { erreur: "Action refusée : ce compte n'est pas administrateur." };

async function preparer() {
  const { supabase } = await exigerUtilisateur();
  if (!(await estAdmin(supabase))) return null;
  return supabase;
}

function brut(donnees: FormData, cle: string): string {
  const v = donnees.get(cle);
  return typeof v === "string" ? v.trim() : "";
}

function jours(donnees: FormData): number {
  const v = Number(brut(donnees, "jours") || "30");
  if (!Number.isInteger(v) || v < 1 || v > 366) throw new ErreurSaisie("Durée : un nombre de jours entre 1 et 366.");
  return v;
}

function erreurBase(error: { code?: string; message?: string }): Etat {
  if (error.code === "23505") return { erreur: "Cette référence de paiement a déjà été utilisée. Vérifie-la." };
  if (error.code === "P0002") return { erreur: "Ce compte n'existe plus. Recharge la page." };
  if (error.code === "22023") return { erreur: error.message ?? "Valeur invalide." };
  return { erreur: messageErreurBase(error) };
}

function rafraichir(cible: string) {
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/utilisateurs/${cible}`);
}

export async function activer(_e: Etat, donnees: FormData): Promise<Etat> {
  const supabase = await preparer();
  if (!supabase) return REFUS;
  try {
    const cible = identifiant(donnees, "cible");
    const reference = brut(donnees, "reference").replace(/\s+/g, " ");
    if (reference.length < 3) throw new ErreurSaisie("Référence du paiement : obligatoire (au moins 3 caractères), par exemple l'identifiant de la transaction.");
    if (reference.length > 80) throw new ErreurSaisie("Référence du paiement : 80 caractères au maximum.");
    const montant = Number(brut(donnees, "montant").replace(",", ".") || "49");
    if (!Number.isFinite(montant) || montant <= 0 || montant > 100000) throw new ErreurSaisie("Montant : un nombre positif, par exemple 49.");
    const devise = brut(donnees, "devise") === "XOF" ? "XOF" : "USD";
    const { data, error } = await supabase.rpc("admin_activer", {
      p_user: cible,
      p_reference: reference,
      p_montant: Math.round(montant * 100) / 100,
      p_devise: devise,
      p_jours: jours(donnees),
    });
    if (error) return erreurBase(error);
    rafraichir(cible);
    return { succes: `Abonnement actif jusqu'au ${formaterJour(data)}. Paiement enregistré.` };
  } catch (e) {
    if (e instanceof ErreurSaisie) return { erreur: e.message };
    throw e;
  }
}

export async function prolonger(_e: Etat, donnees: FormData): Promise<Etat> {
  const supabase = await preparer();
  if (!supabase) return REFUS;
  try {
    const cible = identifiant(donnees, "cible");
    const motif = brut(donnees, "motif").slice(0, 200) || undefined;
    const { data, error } = await supabase.rpc("admin_prolonger", { p_user: cible, p_jours: jours(donnees), p_motif: motif });
    if (error) return erreurBase(error);
    rafraichir(cible);
    return { succes: `Prolongé jusqu'au ${formaterJour(data)}.` };
  } catch (e) {
    if (e instanceof ErreurSaisie) return { erreur: e.message };
    throw e;
  }
}

export async function changerPlan(_e: Etat, donnees: FormData): Promise<Etat> {
  const supabase = await preparer();
  if (!supabase) return REFUS;
  try {
    const cible = identifiant(donnees, "cible");
    const plan = brut(donnees, "plan");
    if (plan !== "gratuit" && plan !== "pro") throw new ErreurSaisie("Plan : choisis Découverte ou Agence.");
    const { error } = await supabase.rpc("admin_changer_plan", { p_user: cible, p_plan: plan });
    if (error) return erreurBase(error);
    rafraichir(cible);
    return { succes: `Plan changé : ${plan === "pro" ? "Agence" : "Découverte"}.` };
  } catch (e) {
    if (e instanceof ErreurSaisie) return { erreur: e.message };
    throw e;
  }
}

export async function suspendre(_e: Etat, donnees: FormData): Promise<Etat> {
  const supabase = await preparer();
  if (!supabase) return REFUS;
  try {
    const cible = identifiant(donnees, "cible");
    const motif = brut(donnees, "motif").slice(0, 200) || undefined;
    const { error } = await supabase.rpc("admin_suspendre", { p_user: cible, p_motif: motif });
    if (error) return erreurBase(error);
    rafraichir(cible);
    return { succes: "Abonnement suspendu. L'agence revient aux limites du plan Découverte." };
  } catch (e) {
    if (e instanceof ErreurSaisie) return { erreur: e.message };
    throw e;
  }
}
