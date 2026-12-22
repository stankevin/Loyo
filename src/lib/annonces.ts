// Annonces : ce qui est partagé entre l'espace agence et la page publique.
import { SUPABASE_URL } from "@/lib/supabase/config";
import { formaterDate, formaterMontant } from "@/lib/format";
import { LIBELLES_TYPE_BIEN, type TypeBien } from "@/lib/types";

/** Les équipements possibles : la même liste que la contrainte de la base (0005). */
export const EQUIPEMENTS = [
  "climatisation",
  "eau_chaude",
  "cuisine_equipee",
  "meuble",
  "parking",
  "gardien",
  "groupe_electrogene",
  "forage",
  "balcon",
  "jardin",
  "piscine",
  "compteur_individuel",
] as const;
export type Equipement = (typeof EQUIPEMENTS)[number];

export const LIBELLES_EQUIPEMENT: Record<Equipement, string> = {
  climatisation: "Climatisation",
  eau_chaude: "Eau chaude",
  cuisine_equipee: "Cuisine équipée",
  meuble: "Meublé",
  parking: "Parking",
  gardien: "Gardien",
  groupe_electrogene: "Groupe électrogène",
  forage: "Forage",
  balcon: "Balcon ou terrasse",
  jardin: "Cour ou jardin",
  piscine: "Piscine",
  compteur_individuel: "Compteurs individuels",
};

export const PHOTOS_MAX = 8;

/** Adresse publique d'une photo du bucket « annonces ». */
export function urlPhoto(chemin: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/annonces/${chemin}`;
}

/** « Appartement, Zone du Bois » : jamais le nom interne du bien. */
export function titreAnnonce(type: string | null, quartier: string | null): string {
  const libelle = LIBELLES_TYPE_BIEN[type as TypeBien] ?? "Logement";
  return quartier ? `${libelle}, ${quartier}` : libelle;
}

/** « 2 chambres, 1 douche » ; « Studio » pour 0 chambre. */
export function pieces(chambres: number, douches: number): string {
  const c = chambres === 0 ? "Sans chambre séparée" : `${chambres} chambre${chambres > 1 ? "s" : ""}`;
  const d = `${douches} douche${douches > 1 ? "s" : ""}`;
  return `${c}, ${d}`;
}

/** « Libre maintenant » ou « Libre le 5 janvier 2027 ». */
export function disponibilite(disponibleLe: string | null, aujourdhui: string): string {
  if (!disponibleLe || disponibleLe <= aujourdhui) return "Libre maintenant";
  return `Libre le ${formaterDate(disponibleLe)}`;
}

/** Ce qu'il faut verser à l'entrée : (caution + avance) × loyer. */
export function sommeEntree(loyer: number, cautionMois: number, avanceMois: number): number {
  return loyer * (cautionMois + avanceMois);
}

/** Le message WhatsApp qu'un futur locataire envoie à l'agence. */
export function messageInteresse(p: { titre: string; loyer: number; lien: string }): string {
  return `Bonjour, je suis intéressé par le logement « ${p.titre} » à ${formaterMontant(
    p.loyer,
  )} par mois. Est-il toujours disponible ? ${p.lien}`;
}
