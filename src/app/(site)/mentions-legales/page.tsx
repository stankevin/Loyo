import type { Metadata } from "next";
import { PageLegale } from "@/components/page-legale";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <PageLegale titre="Mentions légales">
      <h2>Éditeur</h2>
      <p>
        {site.nom} est édité par [À COMPLÉTER : raison sociale, forme juridique, capital], immatriculé au registre du
        commerce sous le numéro [À COMPLÉTER].
      </p>
      <p>Adresse : {site.adresse}. Contact : {site.contact}.</p>
      <p>Directeur de la publication : [À COMPLÉTER].</p>
      <h2>Hébergement</h2>
      <p>
        Le site est hébergé par Vercel Inc. (États-Unis). Les données de l&apos;application sont stockées par Supabase,
        dans un centre de données situé à Paris (France).
      </p>
    </PageLegale>
  );
}
