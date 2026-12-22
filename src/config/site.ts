// L'identité du produit et ses plans. Un seul endroit à modifier.
export const site = {
  nom: "Loyo",
  slogan: "Les loyers de ton agence, sous contrôle",
  description:
    "Pour les agences qui gèrent 30 à 200 logements : Loyo montre chaque matin qui n'a pas payé, relance en un clic sur WhatsApp et envoie le rapport au propriétaire.",
  ville: "Ouagadougou",
  pays: "Burkina Faso",
  /** La monnaie des LOYERS. Le prix de Loyo est en dollars (prixMensuel). */
  devise: "FCFA",
  /** Numéro de contact (WhatsApp et appels), affiché tel quel. */
  contact: "+226\u00a077\u00a071\u00a094\u00a012",
  /** Le même numéro, au format des liens WhatsApp (chiffres seuls). */
  contactWhatsApp: "https://wa.me/22677719412",
  adresse: "[À COMPLÉTER]",
} as const;

export type IdPlan = "gratuit" | "pro";

export type Plan = {
  id: IdPlan;
  nom: string;
  prixMensuel: number; // en dollars (USD)
  limiteBiens: number;
  description: string;
};

export const plans: Record<IdPlan, Plan> = {
  gratuit: {
    id: "gratuit",
    nom: "Découverte",
    prixMensuel: 0,
    limiteBiens: 5,
    description: "Pour essayer Loyo sur quelques logements.",
  },
  pro: {
    id: "pro",
    nom: "Agence",
    prixMensuel: 49,
    limiteBiens: 40,
    description: "Pour une agence qui gère son portefeuille au quotidien.",
  },
};

/** Au-delà de 40 biens (jusqu'à 150) : sur demande. */
export const planSurDemande = {
  nom: "Sur demande",
  limiteBiens: 150,
} as const;
