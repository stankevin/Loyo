"use server";

// Toutes les Server Actions de l'espace agence.
// Règles : exigerUtilisateur() en premier ; chaque champ validé côté serveur ;
// jamais de user_id venant du navigateur (la base le remplit avec auth.uid()) ;
// la RLS et les clés composées font le reste.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerUtilisateur } from "@/lib/auth";
import { lireProfil } from "@/lib/donnees";
import { effacerFichiersPhotos } from "@/lib/annonces-serveur";
import { aujourdhui, decalerMois, moisCourant } from "@/lib/dates";
import { formaterMontant } from "@/lib/format";
import { MOYENS_PAIEMENT, TYPES_BIEN } from "@/lib/types";
import {
  ErreurSaisie,
  choix,
  date,
  email,
  entier,
  identifiant,
  messageErreurBase,
  montant,
  telephone,
  texte,
  texteObligatoire,
  type Etat,
} from "@/lib/validation";

function rafraichir() {
  revalidatePath("/tableau-de-bord", "layout");
}

function versEtat(e: unknown): Etat {
  if (e instanceof ErreurSaisie) return { erreur: e.message };
  console.error("[action]", e instanceof Error ? e.message : e);
  return { erreur: "Une erreur est survenue. Réessaie dans un instant." };
}

// ─── Encaisser un loyer ─────────────────────────────────────────────
export async function encaisser(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const echeanceId = identifiant(donnees, "echeance_id");
    const somme = montant(donnees, "montant", "Montant");
    const payeLe = date(donnees, "paye_le", "Date du paiement");
    const moyen = choix(donnees, "moyen", "Moyen de paiement", MOYENS_PAIEMENT);
    const note = texte(donnees, "note", "Note", { min: 1, max: 200, facultatif: true });

    if (payeLe > aujourdhui()) throw new ErreurSaisie("Date du paiement : elle ne peut pas être dans le futur.");

    // La vue est filtrée par la RLS : une échéance d'une autre agence est introuvable.
    const { data: ech } = await supabase
      .from("vue_echeances")
      .select("id, reste_du")
      .eq("id", echeanceId)
      .maybeSingle();
    if (!ech) throw new ErreurSaisie("Échéance introuvable. Recharge la page.");
    const reste = ech.reste_du ?? 0;
    if (reste <= 0) throw new ErreurSaisie("Ce loyer est déjà entièrement payé.");
    if (somme > reste) {
      throw new ErreurSaisie(`Le montant dépasse le reste dû (${formaterMontant(reste)}).`);
    }

    const { error } = await supabase
      .from("paiements_loyer")
      .insert({ echeance_id: echeanceId, montant: somme, paye_le: payeLe, moyen, note });
    if (error) return { erreur: messageErreurBase(error) };
    rafraichir();
    return {
      succes: somme === reste ? "Encaissé : le loyer est soldé." : `Encaissé. Reste ${formaterMontant(reste - somme)}.`,
    };
  } catch (e) {
    return versEtat(e);
  }
}

// ─── Propriétaires ──────────────────────────────────────────────────
function lireProprietaire(donnees: FormData) {
  return {
    nom_complet: texteObligatoire(donnees, "nom_complet", "Nom complet"),
    telephone: telephone(donnees, "telephone", "Téléphone", { facultatif: true }),
    email: email(donnees, "email", { facultatif: true }),
    pays: texteObligatoire(donnees, "pays", "Pays de résidence", { max: 60 }),
  };
}

export async function ajouterProprietaire(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const { error } = await supabase.from("proprietaires").insert(lireProprietaire(donnees));
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect(donnees.get("retour") === "bien" ? "/tableau-de-bord/biens/nouveau" : "/tableau-de-bord/proprietaires");
}

export async function modifierProprietaire(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const id = identifiant(donnees, "id");
    const { data, error } = await supabase
      .from("proprietaires")
      .update(lireProprietaire(donnees))
      .eq("id", id)
      .select("id");
    if (error) return { erreur: messageErreurBase(error) };
    if (!data?.length) return { erreur: "Propriétaire introuvable." };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect("/tableau-de-bord/proprietaires");
}

export async function supprimerProprietaire(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const id = identifiant(donnees, "id");
    const { count } = await supabase
      .from("biens")
      .select("id", { count: "exact", head: true })
      .eq("proprietaire_id", id);
    if ((count ?? 0) > 0) {
      return { erreur: `Ce propriétaire a encore ${count} bien(s). Supprime ou réattribue ses biens d'abord.` };
    }
    const { error } = await supabase.from("proprietaires").delete().eq("id", id);
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect("/tableau-de-bord/proprietaires");
}

export async function regenererLien(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const id = identifiant(donnees, "id");
    const { data, error } = await supabase.rpc("regenerer_jeton_rapport", { p_proprietaire: id });
    if (error) return { erreur: messageErreurBase(error) };
    if (!data) return { erreur: "Propriétaire introuvable." };
    rafraichir();
    return { succes: "Nouveau lien créé. L'ancien ne fonctionne plus." };
  } catch (e) {
    return versEtat(e);
  }
}

// ─── Locataires ─────────────────────────────────────────────────────
function lireLocataire(donnees: FormData) {
  return {
    nom_complet: texteObligatoire(donnees, "nom_complet", "Nom complet"),
    telephone: telephone(donnees, "telephone", "Téléphone") as string,
  };
}

export async function ajouterLocataire(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const { error } = await supabase.from("locataires").insert(lireLocataire(donnees));
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect("/tableau-de-bord/locataires");
}

export async function modifierLocataire(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const id = identifiant(donnees, "id");
    const { data, error } = await supabase
      .from("locataires")
      .update(lireLocataire(donnees))
      .eq("id", id)
      .select("id");
    if (error) return { erreur: messageErreurBase(error) };
    if (!data?.length) return { erreur: "Locataire introuvable." };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect("/tableau-de-bord/locataires");
}

export async function supprimerLocataire(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const id = identifiant(donnees, "id");
    const { count } = await supabase
      .from("baux")
      .select("id", { count: "exact", head: true })
      .eq("locataire_id", id);
    if ((count ?? 0) > 0) {
      return {
        erreur:
          "Ce locataire a un historique de baux : on le garde pour ne pas perdre les loyers passés. Termine son bail si besoin.",
      };
    }
    const { error } = await supabase.from("locataires").delete().eq("id", id);
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect("/tableau-de-bord/locataires");
}

// ─── Biens ──────────────────────────────────────────────────────────
function lireBien(donnees: FormData) {
  return {
    nom: texteObligatoire(donnees, "nom", "Nom du bien", { max: 80 }),
    proprietaire_id: identifiant(donnees, "proprietaire_id"),
    type: choix(donnees, "type", "Type de bien", TYPES_BIEN),
    quartier: texteObligatoire(donnees, "quartier", "Quartier", { max: 60 }),
    ville: texteObligatoire(donnees, "ville", "Ville", { max: 60 }),
    adresse: texte(donnees, "adresse", "Adresse", { min: 2, max: 200, facultatif: true }),
  };
}

export async function ajouterBien(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase, utilisateur } = await exigerUtilisateur();
  let nouvelId: string;
  try {
    const bien = lireBien(donnees);
    // Limite du plan, vérifiée côté serveur.
    const profil = await lireProfil(supabase, utilisateur.id);
    const { count } = await supabase.from("biens").select("id", { count: "exact", head: true });
    if ((count ?? 0) >= profil.limiteBiens) {
      return {
        erreur: `Ton plan permet ${profil.limiteBiens} biens au maximum. Passe au plan supérieur pour en ajouter.`,
      };
    }
    const { data, error } = await supabase.from("biens").insert(bien).select("id").single();
    if (error) {
      if (error.code === "23503") return { erreur: "Propriétaire introuvable. Choisis-en un dans la liste." };
      return { erreur: messageErreurBase(error) };
    }
    nouvelId = data.id;
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect(`/tableau-de-bord/biens/${nouvelId}`);
}

export async function modifierBien(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  let id: string;
  try {
    id = identifiant(donnees, "id");
    const { data, error } = await supabase.from("biens").update(lireBien(donnees)).eq("id", id).select("id");
    if (error) {
      if (error.code === "23503") return { erreur: "Propriétaire introuvable. Choisis-en un dans la liste." };
      return { erreur: messageErreurBase(error) };
    }
    if (!data?.length) return { erreur: "Bien introuvable." };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect(`/tableau-de-bord/biens/${id}`);
}

export async function supprimerBien(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const id = identifiant(donnees, "id");
    const { count } = await supabase
      .from("baux")
      .select("id", { count: "exact", head: true })
      .eq("bien_id", id)
      .is("fin", null);
    if ((count ?? 0) > 0) {
      return { erreur: "Ce bien a un bail en cours. Termine le bail avant de supprimer le bien." };
    }
    // Les lignes d'annonce partent avec le bien (cascade) ; les fichiers photos, non : on les efface d'abord.
    const { data: annonce } = await supabase.from("annonces").select("id").eq("bien_id", id).maybeSingle();
    if (annonce) await effacerFichiersPhotos(supabase, annonce.id);
    const { error } = await supabase.from("biens").delete().eq("id", id);
    if (error) return { erreur: messageErreurBase(error) };
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect("/tableau-de-bord/biens");
}

// ─── Baux ───────────────────────────────────────────────────────────
export async function mettreEnLocation(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  let bienId: string;
  try {
    bienId = identifiant(donnees, "bien_id");
    const loyer = montant(donnees, "loyer_mensuel", "Loyer mensuel");
    const jour = entier(donnees, "jour_echeance", "Jour d'échéance", 1, 28);
    const debut = date(donnees, "debut", "Date de début");

    let locataireId: string;
    if (donnees.get("mode_locataire") === "nouveau") {
      const { data, error } = await supabase
        .from("locataires")
        .insert(lireLocataire(donnees))
        .select("id")
        .single();
      if (error) return { erreur: messageErreurBase(error) };
      locataireId = data.id;
    } else {
      locataireId = identifiant(donnees, "locataire_id");
    }

    const { error } = await supabase
      .from("baux")
      .insert({ bien_id: bienId, locataire_id: locataireId, loyer_mensuel: loyer, jour_echeance: jour, debut });
    if (error) {
      if (error.code === "23505") return { erreur: "Ce bien a déjà un bail en cours." };
      if (error.code === "23503") return { erreur: "Bien ou locataire introuvable. Recharge la page." };
      return { erreur: messageErreurBase(error) };
    }
    // Crée tout de suite l'échéance du mois en cours (sans doublon).
    if (debut <= aujourdhui()) await supabase.rpc("generer_echeances", { p_mois: moisCourant() });
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect(`/tableau-de-bord/biens/${bienId}`);
}

export async function terminerBail(_etat: Etat, donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  try {
    const id = identifiant(donnees, "bail_id");
    const fin = date(donnees, "fin", "Date de fin");
    const { data: bail } = await supabase.from("baux").select("id, debut, fin").eq("id", id).maybeSingle();
    if (!bail || bail.fin) throw new ErreurSaisie("Bail introuvable ou déjà terminé.");
    if (fin < bail.debut) throw new ErreurSaisie("La date de fin doit être après le début du bail.");
    const { error } = await supabase.from("baux").update({ fin }).eq("id", id);
    if (error) return { erreur: messageErreurBase(error) };
    rafraichir();
    return { succes: "Bail terminé. Le bien est de nouveau libre." };
  } catch (e) {
    return versEtat(e);
  }
}

// ─── L'exemple Kaya Immo ────────────────────────────────────────────
// Données inventées, créées pour l'agence connectée uniquement.
export async function chargerExempleKaya(_etat: Etat, _donnees: FormData): Promise<Etat> {
  const { supabase } = await exigerUtilisateur();
  void _donnees;
  try {
    const { count } = await supabase.from("biens").select("id", { count: "exact", head: true });
    if ((count ?? 0) > 0) return { erreur: "L'exemple ne se charge que dans une agence vide." };

    const { count: nbPersonnes } = await supabase
      .from("proprietaires")
      .select("id", { count: "exact", head: true });
    if ((nbPersonnes ?? 0) > 0) return { erreur: "L'exemple ne se charge que dans une agence vide." };

    // 1. Propriétaires : un à Ouagadougou, une à Paris, un à Montréal.
    const { data: proprios, error: e1 } = await supabase
      .from("proprietaires")
      .insert([
        { nom_complet: "Seydou Ouédraogo", telephone: "+22600000101", pays: "Burkina Faso" },
        { nom_complet: "Awa Kaboré", telephone: "+33600000102", email: "awa.kabore@exemple.invalid", pays: "France" },
        { nom_complet: "Paul Zongo", telephone: "+15140000103", pays: "Canada" },
      ])
      .select("id, nom_complet");
    if (e1 || !proprios) throw new Error(e1?.message ?? "proprietaires");
    const P = Object.fromEntries(proprios.map((p) => [p.nom_complet, p.id]));

    // 2. Huit biens.
    const { data: biens, error: e2 } = await supabase
      .from("biens")
      .insert([
        { nom: "Villa Les Flamboyants", type: "villa", quartier: "Ouaga 2000", ville: "Ouagadougou", adresse: "Ouaga 2000, zone A", proprietaire_id: P["Awa Kaboré"] },
        { nom: "Appartement A3", type: "appartement", quartier: "Zone du Bois", ville: "Ouagadougou", adresse: "Zone du Bois, imm. Les Palmiers", proprietaire_id: P["Awa Kaboré"] },
        { nom: "Appartement B1", type: "appartement", quartier: "Zone du Bois", ville: "Ouagadougou", adresse: "Zone du Bois, imm. Les Palmiers", proprietaire_id: P["Awa Kaboré"] },
        { nom: "Studio Gounghin 2", type: "studio", quartier: "Gounghin", ville: "Ouagadougou", adresse: "Gounghin Sud", proprietaire_id: P["Seydou Ouédraogo"] },
        { nom: "Studio Gounghin 5", type: "studio", quartier: "Gounghin", ville: "Ouagadougou", adresse: "Gounghin Sud", proprietaire_id: P["Seydou Ouédraogo"] },
        { nom: "Duplex Koulouba", type: "villa", quartier: "Koulouba", ville: "Ouagadougou", adresse: "Koulouba", proprietaire_id: P["Paul Zongo"] },
        { nom: "Bureau Centre-ville 4e", type: "bureau", quartier: "Centre-ville", ville: "Ouagadougou", adresse: "Avenue Kwamé N'Krumah", proprietaire_id: P["Paul Zongo"] },
        { nom: "Magasin Pissy", type: "magasin", quartier: "Pissy", ville: "Ouagadougou", adresse: "Pissy", proprietaire_id: P["Seydou Ouédraogo"] },
      ])
      .select("id, nom");
    if (e2 || !biens) throw new Error(e2?.message ?? "biens");
    const B = Object.fromEntries(biens.map((b) => [b.nom, b.id]));

    // 3. Sept locataires, numéros fictifs.
    const noms = [
      "Issa Sawadogo",
      "Mariam Compaoré",
      "Ibrahim Traoré",
      "Aminata Kinda",
      "Serge Nikiéma",
      "Fatou Sanou",
      "Cabinet Tapsoba",
    ];
    const { data: locs, error: e3 } = await supabase
      .from("locataires")
      .insert(noms.map((nom, i) => ({ nom_complet: nom, telephone: `+226000000${String(i + 1).padStart(2, "0")}` })))
      .select("id, nom_complet");
    if (e3 || !locs) throw new Error(e3?.message ?? "locataires");
    const L = Object.fromEntries(locs.map((l) => [l.nom_complet, l.id]));

    // 4. Sept baux (le Magasin Pissy reste vacant), commencés il y a 6 mois.
    const debut = decalerMois(moisCourant(), -6);
    const baux = [
      { bien: "Villa Les Flamboyants", loc: "Issa Sawadogo", loyer: 450000, jour: 5 },
      { bien: "Appartement A3", loc: "Mariam Compaoré", loyer: 180000, jour: 5 },
      { bien: "Appartement B1", loc: "Ibrahim Traoré", loyer: 175000, jour: 10 },
      { bien: "Studio Gounghin 2", loc: "Aminata Kinda", loyer: 75000, jour: 1 },
      { bien: "Studio Gounghin 5", loc: "Serge Nikiéma", loyer: 80000, jour: 1 },
      { bien: "Duplex Koulouba", loc: "Fatou Sanou", loyer: 350000, jour: 1 },
      { bien: "Bureau Centre-ville 4e", loc: "Cabinet Tapsoba", loyer: 400000, jour: 5 },
    ];
    const { error: e4 } = await supabase.from("baux").insert(
      baux.map((b) => ({
        bien_id: B[b.bien],
        locataire_id: L[b.loc],
        loyer_mensuel: b.loyer,
        jour_echeance: b.jour,
        debut,
      })),
    );
    if (e4) throw new Error(e4.message);

    // 5. Les échéances des 3 derniers mois (le mois en cours et les deux précédents).
    const m0 = moisCourant();
    const mois = [decalerMois(m0, -2), decalerMois(m0, -1), m0];
    for (const m of mois) {
      const { error } = await supabase.rpc("generer_echeances", { p_mois: m });
      if (error) throw new Error(error.message);
    }
    const { data: echs, error: e5 } = await supabase
      .from("vue_echeances")
      .select("id, mois, montant_du, date_limite, locataire_nom")
      .in("mois", mois);
    if (e5 || !echs) throw new Error(e5?.message ?? "echeances");

    // 6. Des paiements variés.
    //    Mois -2 et -1 : tout est payé.
    //    Mois en cours : 4 payés, un partiel (Ibrahim Traoré),
    //    deux en retard (Aminata Kinda et Serge Nikiéma, échéance le 1er).
    const jour = aujourdhui();
    const paiements: { echeance_id: string; montant: number; paye_le: string; moyen: "especes" | "mobile_money" | "virement" }[] = [];
    const moyenDe = (nom: string) =>
      nom === "Cabinet Tapsoba" ? "virement" : nom === "Issa Sawadogo" || nom === "Fatou Sanou" ? "virement" : "mobile_money";
    const datePaiement = (limite: string) => (limite < jour ? limite : jour);
    for (const e of echs) {
      const nom = e.locataire_nom ?? "";
      const limite = e.date_limite as string;
      const du = e.montant_du as number;
      if (e.mois !== m0 || ["Issa Sawadogo", "Mariam Compaoré", "Cabinet Tapsoba", "Fatou Sanou"].includes(nom)) {
        paiements.push({ echeance_id: e.id as string, montant: du, paye_le: datePaiement(limite), moyen: moyenDe(nom) });
      } else if (nom === "Ibrahim Traoré") {
        paiements.push({ echeance_id: e.id as string, montant: 100000, paye_le: jour, moyen: "especes" });
      }
    }
    const { error: e6 } = await supabase.from("paiements_loyer").insert(paiements);
    if (e6) throw new Error(e6.message);
  } catch (e) {
    return versEtat(e);
  }
  rafraichir();
  redirect("/tableau-de-bord");
}
