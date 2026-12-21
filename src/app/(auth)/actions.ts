"use server";

import { redirect } from "next/navigation";
import { creerClientServeur } from "@/lib/supabase/serveur";
import { supabaseConfigure } from "@/lib/supabase/config";
import { cheminSur, origineDuSite } from "@/lib/origine";
import { ErreurSaisie, email, texteObligatoire, type Etat } from "@/lib/validation";

const MODE_DEMO =
  "Mode démo : la base n'est pas encore branchée (.env.local manquant). La connexion est désactivée.";

function motDePasse(donnees: FormData, minimum: number): string {
  const v = donnees.get("mot_de_passe");
  const mdp = typeof v === "string" ? v : "";
  if (mdp.length < minimum) throw new ErreurSaisie(`Mot de passe : au moins ${minimum} caractères.`);
  if (mdp.length > 72) throw new ErreurSaisie("Mot de passe : 72 caractères au maximum.");
  return mdp;
}

export async function seConnecter(_etat: Etat, donnees: FormData): Promise<Etat> {
  if (!supabaseConfigure()) return { erreur: MODE_DEMO };
  let adresse: string, mdp: string;
  try {
    adresse = email(donnees, "email") as string;
    mdp = motDePasse(donnees, 1);
  } catch (e) {
    if (e instanceof ErreurSaisie) return { erreur: e.message };
    throw e;
  }
  const supabase = await creerClientServeur();
  const { error } = await supabase.auth.signInWithPassword({ email: adresse, password: mdp });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { erreur: "Confirme d'abord ton adresse : clique sur le lien reçu par e-mail." };
    }
    return { erreur: "E-mail ou mot de passe incorrect." };
  }
  redirect(cheminSur(donnees.get("suite")));
}

export async function sInscrire(_etat: Etat, donnees: FormData): Promise<Etat> {
  if (!supabaseConfigure()) return { erreur: MODE_DEMO };
  let nomAgence: string, adresse: string, mdp: string;
  try {
    nomAgence = texteObligatoire(donnees, "nom_agence", "Nom de l'agence", { max: 80 });
    adresse = email(donnees, "email") as string;
    mdp = motDePasse(donnees, 8);
  } catch (e) {
    if (e instanceof ErreurSaisie) return { erreur: e.message };
    throw e;
  }
  const supabase = await creerClientServeur();
  const { data, error } = await supabase.auth.signUp({
    email: adresse,
    password: mdp,
    options: {
      data: { nom_agence: nomAgence },
      emailRedirectTo: `${await origineDuSite()}/auth/confirmer`,
    },
  });
  if (error) {
    if (error.code === "user_already_exists") return { erreur: "Un compte existe déjà avec cet e-mail. Connecte-toi." };
    if (error.code === "weak_password") return { erreur: "Mot de passe trop faible : mélange lettres et chiffres." };
    if (error.status === 429) return { erreur: "Trop de tentatives. Réessaie dans quelques minutes." };
    return { erreur: "L'inscription n'a pas abouti. Réessaie dans un instant." };
  }
  if (data.session) redirect("/tableau-de-bord");
  return {
    succes: `C'est presque fini : ouvre l'e-mail envoyé à ${adresse} et clique sur le lien pour activer ton compte.`,
  };
}

export async function seDeconnecter() {
  if (supabaseConfigure()) {
    const supabase = await creerClientServeur();
    await supabase.auth.signOut();
  }
  redirect("/connexion");
}
