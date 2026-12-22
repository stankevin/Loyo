import type { Metadata } from "next";
import Link from "next/link";
import { TableauTarifs } from "@/components/tarifs";
import { cls } from "@/components/ui";
import { plans, site } from "@/config/site";
import { formaterArgent } from "@/lib/abonnement";

export const metadata: Metadata = {
  title: "Tarifs",
  description: `Loyo est gratuit jusqu'à ${plans.gratuit.limiteBiens} biens. Plan Agence : ${formaterArgent(plans.pro.prixMensuel, "USD")} par mois jusqu'à ${plans.pro.limiteBiens} biens.`,
};

const INCLUS = [
  "Le tableau des loyers du mois, avec les retards en premier",
  "La relance WhatsApp en un clic, message prêt",
  "L'encaissement des paiements, même partiels",
  "Un lien de rapport secret pour chaque propriétaire",
  "L'historique des loyers de chaque bien",
  "L'accès depuis le téléphone et l'ordinateur",
];

export default function PageTarifs() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      <h1 className="max-w-3xl text-[2.6rem] leading-[1.05] sm:text-6xl">Un prix selon le nombre de logements que tu gères</h1>
      <p className="mt-5 max-w-2xl text-lg text-texte-doux">
        Toutes les fonctions sont incluses dans chaque plan. Prix en dollars américains, sans engagement :
        tu arrêtes quand tu veux. Les loyers de tes locataires, eux, restent en {site.devise}.
      </p>

      <TableauTarifs />

      <section className="mt-16 grid gap-10 border-t-2 border-texte pt-10 md:grid-cols-2 md:gap-12">
        <div>
          <h2 className="text-2xl">Inclus dans tous les plans</h2>
          <ul className="mt-4 divide-y divide-bordure border-y border-bordure">
            {INCLUS.map((i) => (
              <li key={i} className="py-3">
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl">Pas encore dans Loyo</h2>
          <p className="mt-4 text-texte-doux">
            Le paiement des loyers en ligne, la comptabilité, les contrats et plusieurs utilisateurs par agence. On
            préfère te le dire maintenant.
          </p>
          <p className="mt-3 text-texte-doux">
            Le passage au plan Agence se fait pour l&apos;instant avec nous directement, sur WhatsApp au {site.contact}.
          </p>
        </div>
      </section>

      <div className="mt-14">
        <Link href="/inscription" className={cls.cta}>
          Créer mon agence gratuitement
        </Link>
      </div>
    </main>
  );
}
