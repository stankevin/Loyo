"use server";

// Server Actions des annonces. Mêmes règles que ../actions.ts :
// exigerUtilisateur() en premier, chaque champ validé côté serveur,
// jamais de user_id venant du navigateur ; la RLS et les clés composées font le reste.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerUtilisateur } from "@/lib/auth";
import { effacerFichiersPhotos } from "@/lib/annonces-serveur";
import { EQUIPEMENTS, PHOTOS_MAX, type Equipement } from "@/lib/annonces";
import {
  ErreurSaisie,
  date,
  entier,
  estUuid,
  identifiant,
  messageErreurBase,
  montant,
  telephone,
  texte,
  type Etat,
} from "@/lib/validation";

function rafraichir() {
  revalidatePath("/tableau-de-bord", "layout");
  revalidatePath("/annonces/[page]", "page");
  revalidatePath("/annonces");
}

function versEtat(e: unknown): Etat {
  if (e instanceof ErreurSaisie) return { erreur: e.message };
  console.error("[annonces]", e instanceof Error ? e.message : e);
  return { erreur: "Une erreur est survenue. Réessaie dans un instant." };
}

function equipements(donnees: FormData): Equipement[] {
  const choisis = donnees.getAll("equipements").map(String);
  for (const e of choisis) {
    if (!(EQUIPEMENTS as readonly string[]).includes(e)) {
      throw new ErreurSaisie("Équipements : choisis dans la liste.");
    }
  }
  return [...new Set(choisis)] as Equipement[];
}

// ─── Créer ou modifier l'annonce d'un bien ──────────────────────────
export async function enregistrerAnnonce(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  let bienId: string;
  try {
    bienId = identifiant(donnees, "bien_id");
    const dispo = String(donnees.get("disponible_le") ?? "").trim();
    const valeurs = {
      loyer: montant(donnees, "loyer", "Loyer demandé"),
      caution_mois: entier(donnees, "caution_mois", "Caution (mois)", 0, 12),
      avance_mois: entier(donnees, "avance_mois", "Avance (mois)", 0, 12),
      chambres: entier(donnees, "chambres", "Chambres", 0, 20),
      douches: entier(donnees, "douches", "Douches", 0, 20),
      equipements: equipements(donnees),
      disponible_le: dispo ? date(donnees, "disponible_le", "Disponible à partir du") : null,
      description: texte(donnees, "description", "Description", { min: 1, max: 1000, facultatif: true }),
      modifiee_le: new Date().toISOString(),
    };

    // La RLS rend introuvable le bien d'une autre agence.
    const { data: bien } = await supabase.from("biens").select("id").eq("id", bienId).maybeSingle();
    if (!bien) throw new ErreurSaisie("Bien introuvable. Recharge la page.");

    const { error } = await supabase
      .from("annonces")
      .upsert({ bien_id: bienId, ...valeurs }, { onConflict: "bien_id" });
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  return { succes: "Annonce enregistrée." };
}

// ─── Publier ou retirer ─────────────────────────────────────────────
export async function changerPublication(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase, utilisateur } = await exigerUtilisateur();
  try {
    const annonceId = identifiant(donnees, "annonce_id");
    const publier = donnees.get("publier") === "1";

    if (publier) {
      const { data: profil } = await supabase
        .from("profils")
        .select("telephone")
        .eq("user_id", utilisateur.id)
        .maybeSingle();
      if (!profil?.telephone) {
        throw new ErreurSaisie(
          "Ajoute d'abord le numéro WhatsApp de l'agence (page Annonces) : c'est là que les intéressés t'écriront.",
        );
      }
      const { error: erreurPage } = await supabase.rpc("assurer_page_annonces");
      if (erreurPage) return { erreur: messageErreurBase(erreurPage) };
    }

    const { data, error } = await supabase
      .from("annonces")
      .update({ publiee: publier, modifiee_le: new Date().toISOString() })
      .eq("id", annonceId)
      .select("id");
    if (error) return { erreur: messageErreurBase(error) };
    if (!data?.length) throw new ErreurSaisie("Annonce introuvable. Recharge la page.");
    rafraichir();
    return {
      succes: publier
        ? "Annonce publiée : elle est visible sur ta page publique."
        : "Annonce retirée : elle n'est plus visible du public.",
    };
  } catch (e) {
    return versEtat(e);
  }
}

// ─── Supprimer l'annonce (et ses photos) ────────────────────────────
export async function supprimerAnnonce(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  let bienId: string;
  try {
    const annonceId = identifiant(donnees, "annonce_id");
    const { data: annonce } = await supabase.from("annonces").select("id, bien_id").eq("id", annonceId).maybeSingle();
    if (!annonce) throw new ErreurSaisie("Annonce introuvable. Recharge la page.");
    bienId = annonce.bien_id;
    await effacerFichiersPhotos(supabase, annonceId);
    const { error } = await supabase.from("annonces").delete().eq("id", annonceId);
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect(`/tableau-de-bord/biens/${bienId}`);
}

// ─── Photos ─────────────────────────────────────────────────────────
/**
 * Appelée par le navigateur APRÈS avoir déposé le fichier dans le stockage
 * (la policy du bucket n'accepte que le dossier de l'agence connectée).
 * On vérifie le chemin, l'annonce et la présence du fichier avant d'enregistrer.
 */
export async function ajouterPhoto(annonceId: string, chemin: string): Promise<Etat> {
  const { supabase, utilisateur } = await exigerUtilisateur();
  try {
    if (!estUuid(annonceId)) throw new ErreurSaisie("Annonce introuvable. Recharge la page.");
    const attendu = new RegExp(
      `^${utilisateur.id}/${annonceId}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(webp|jpg)$`,
    );
    if (typeof chemin !== "string" || !attendu.test(chemin)) throw new ErreurSaisie("Photo refusée : chemin invalide.");

    const { data: annonce } = await supabase.from("annonces").select("id").eq("id", annonceId).maybeSingle();
    if (!annonce) throw new ErreurSaisie("Annonce introuvable. Recharge la page.");

    const { count } = await supabase
      .from("annonce_photos")
      .select("id", { count: "exact", head: true })
      .eq("annonce_id", annonceId);
    if ((count ?? 0) >= PHOTOS_MAX) {
      await supabase.storage.from("annonces").remove([chemin]);
      throw new ErreurSaisie(`${PHOTOS_MAX} photos au plus par annonce.`);
    }

    const dossier = chemin.slice(0, chemin.lastIndexOf("/"));
    const nom = chemin.slice(chemin.lastIndexOf("/") + 1);
    const { data: fichiers } = await supabase.storage.from("annonces").list(dossier, { search: nom, limit: 1 });
    if (!fichiers?.some((f) => f.name === nom)) throw new ErreurSaisie("Photo introuvable : réessaie l'envoi.");

    const { error } = await supabase
      .from("annonce_photos")
      .insert({ annonce_id: annonceId, chemin, ordre: count ?? 0 });
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  return { succes: "Photo ajoutée." };
}

export async function supprimerPhoto(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const photoId = identifiant(donnees, "photo_id");
    const { data: photo } = await supabase.from("annonce_photos").select("id, chemin").eq("id", photoId).maybeSingle();
    if (!photo) throw new ErreurSaisie("Photo introuvable. Recharge la page.");
    const { error } = await supabase.from("annonce_photos").delete().eq("id", photoId);
    if (error) return { erreur: messageErreurBase(error) };
    await supabase.storage.from("annonces").remove([photo.chemin]);
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  return { succes: "Photo retirée." };
}

/** Met une photo en premier : c'est elle qu'on voit d'abord sur la page publique. */
export async function photoEnPremier(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const photoId = identifiant(donnees, "photo_id");
    const { data: photo } = await supabase.from("annonce_photos").select("id, annonce_id").eq("id", photoId).maybeSingle();
    if (!photo) throw new ErreurSaisie("Photo introuvable. Recharge la page.");
    const { data: toutes } = await supabase
      .from("annonce_photos")
      .select("id")
      .eq("annonce_id", photo.annonce_id)
      .order("ordre")
      .order("cree_le");
    const ordre = [photoId, ...(toutes ?? []).map((p) => p.id).filter((id) => id !== photoId)];
    for (const [i, id] of ordre.entries()) {
      const { error } = await supabase.from("annonce_photos").update({ ordre: i }).eq("id", id);
      if (error) return { erreur: messageErreurBase(error) };
    }
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  return { succes: "Cette photo s'affiche maintenant en premier." };
}

// ─── Numéro WhatsApp de l'agence ────────────────────────────────────
export async function enregistrerTelephoneAgence(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase, utilisateur } = await exigerUtilisateur();
  try {
    const numero = telephone(donnees, "telephone", "Numéro WhatsApp de l'agence");
    const { error } = await supabase.from("profils").update({ telephone: numero }).eq("user_id", utilisateur.id);
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  return { succes: "Numéro enregistré." };
}
