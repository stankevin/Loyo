import { formaterMois, formaterNombre } from "@/lib/format";
import { site } from "@/config/site";

/** Lien wa.me : numéro réduit aux chiffres (sans + ni espace), texte encodé. */
export function lienWhatsApp(telephone: string | null | undefined, texte: string): string {
  const numero = (telephone ?? "").replace(/\D/g, "");
  const base = numero ? `https://wa.me/${numero}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(texte)}`;
}

function prenom(nomComplet: string): string {
  return nomComplet.trim().split(/\s+/)[0] ?? nomComplet;
}

/** Le message de relance du cahier des charges, prêt à envoyer. */
export function messageRelance(p: {
  locataire: string;
  mois: string; // AAAA-MM-01
  montant: number;
  bien: string;
  agence: string;
}): string {
  return `Bonjour ${prenom(p.locataire)}, votre loyer de ${formaterMois(p.mois)} (${formaterNombre(
    p.montant,
  )} ${site.devise}) pour ${p.bien} n'est pas encore réglé. Merci de nous contacter. ${p.agence}`;
}

/** Message pour envoyer son lien de rapport à un propriétaire. */
export function messageRapport(p: { proprietaire: string; lien: string; agence: string }): string {
  return `Bonjour ${prenom(p.proprietaire)}, voici le suivi des loyers de vos biens, mis à jour en temps réel : ${p.lien}\n${p.agence}`;
}
