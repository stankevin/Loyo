import type { Database } from "./database.types";

export type { Database };

type Tables = Database["public"]["Tables"];
export type Profil = Tables["profils"]["Row"];
export type Proprietaire = Tables["proprietaires"]["Row"];
export type Bien = Tables["biens"]["Row"];
export type Locataire = Tables["locataires"]["Row"];
export type Bail = Tables["baux"]["Row"];
export type Echeance = Tables["echeances"]["Row"];
export type PaiementLoyer = Tables["paiements_loyer"]["Row"];
export type LigneEcheance = Database["public"]["Views"]["vue_echeances"]["Row"];
export type LigneRapport =
  Database["public"]["Functions"]["rapport_proprietaire"]["Returns"][number];

export const STATUTS = ["en_retard", "partielle", "a_venir", "payee"] as const;
export type Statut = (typeof STATUTS)[number];

export const TYPES_BIEN = ["appartement", "studio", "villa", "magasin", "bureau"] as const;
export type TypeBien = (typeof TYPES_BIEN)[number];

export const MOYENS_PAIEMENT = ["especes", "mobile_money", "virement"] as const;
export type MoyenPaiement = (typeof MOYENS_PAIEMENT)[number];

export const LIBELLES_TYPE_BIEN: Record<TypeBien, string> = {
  appartement: "Appartement",
  studio: "Studio",
  villa: "Villa",
  magasin: "Magasin",
  bureau: "Bureau",
};

export const LIBELLES_MOYEN: Record<MoyenPaiement, string> = {
  especes: "Espèces",
  mobile_money: "Mobile Money",
  virement: "Virement",
};
