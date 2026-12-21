import type { Metadata } from "next";
import { PageLegale } from "@/components/page-legale";
import { plans, site } from "@/config/site";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

export default function Conditions() {
  return (
    <PageLegale titre="Conditions d'utilisation">
      <h2>Le service</h2>
      <p>
        {site.nom} aide les agences immobilières à suivre les loyers : tableau du mois, relances WhatsApp préparées,
        rapports pour les propriétaires. {site.nom} n&apos;encaisse aucun loyer et n&apos;envoie aucun message à ta place.
      </p>
      <h2>Ton compte</h2>
      <p>
        Un compte correspond à une agence. Tu es responsable des informations que tu saisis et de la confidentialité de
        ton mot de passe. Tu dois avoir l&apos;accord de tes locataires et propriétaires pour enregistrer leurs coordonnées.
      </p>
      <h2>Les plans</h2>
      <p>
        Le plan {plans.gratuit.nom} est gratuit jusqu&apos;à {plans.gratuit.limiteBiens} biens. Le plan {plans.pro.nom} est
        payable chaque mois, sans engagement. Les modalités de paiement : [À COMPLÉTER].
      </p>
      <h2>Responsabilité</h2>
      <p>
        {site.nom} est fourni tel quel. Nous faisons notre possible pour qu&apos;il soit disponible et exact, mais les
        montants affichés dépendent des informations saisies par l&apos;agence.
      </p>
      <h2>Droit applicable</h2>
      <p>[À COMPLÉTER : droit applicable et juridiction compétente].</p>
    </PageLegale>
  );
}
