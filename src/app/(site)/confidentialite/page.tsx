import type { Metadata } from "next";
import { PageLegale } from "@/components/page-legale";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Confidentialite() {
  return (
    <PageLegale titre="Politique de confidentialité">
      <h2>Quelles données</h2>
      <p>
        Pour ton compte : ton e-mail et le nom de ton agence. Pour ton activité : les biens, propriétaires,
        locataires, baux et paiements que tu saisis. {site.nom} ne collecte rien d&apos;autre.
      </p>
      <h2>Pourquoi</h2>
      <p>
        Uniquement pour te fournir le service : afficher tes loyers, préparer tes relances et les rapports de tes
        propriétaires. Aucune donnée n&apos;est vendue ni utilisée pour de la publicité.
      </p>
      <h2>Qui y a accès</h2>
      <p>
        Toi seul, avec ton compte. Chaque agence est isolée des autres au niveau de la base de données. Le rapport
        d&apos;un propriétaire n&apos;est visible qu&apos;avec son lien secret, que tu peux régénérer à tout moment.
      </p>
      <h2>Où et combien de temps</h2>
      <p>
        Les données sont stockées en France (Paris) par Supabase. Elles sont conservées tant que ton compte existe, et
        supprimées avec lui.
      </p>
      <h2>Tes droits</h2>
      <p>
        Tu peux demander l&apos;accès, la correction ou la suppression de tes données en nous écrivant sur WhatsApp au {site.contact}.
        Responsable du traitement : [À COMPLÉTER].
      </p>
    </PageLegale>
  );
}
