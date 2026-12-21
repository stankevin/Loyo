import type { Metadata } from "next";
import Link from "next/link";
import { TableauTarifs } from "@/components/tarifs";
import { cls } from "@/components/ui";
import { plans, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Tarifs",
  description: `Loyo est gratuit jusqu'à ${plans.gratuit.limiteBiens} biens. Plan Agence : 15 000 FCFA par mois jusqu'à ${plans.pro.limiteBiens} biens.`,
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
    <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <p className={`${cls.surtitre} text-center`}>Tarifs</p>
      <h1 className="mx-auto mt-3 max-w-2xl text-center text-4xl font-bold sm:text-5xl">Un prix clair, selon tes logements</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-texte-doux">
        Tu paies selon le nombre de biens que tu gères. Toutes les fonctions sont incluses dans chaque plan. Prix en{" "}
        {site.devise}, sans engagement.
      </p>

      <TableauTarifs />

      <section className="mt-16 grid gap-4 md:grid-cols-2">
        <div className={`${cls.carte} p-6 sm:p-8`}>
          <h2 className="text-lg font-semibold">Inclus dans tous les plans</h2>
          <ul className="mt-3 space-y-2 text-texte-doux">
            {INCLUS.map((i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-surface-2 p-6 sm:p-8">
          <h2 className="text-lg font-semibold">Pas encore dans Loyo</h2>
          <p className="mt-3 text-texte-doux">
            Le paiement des loyers en ligne, la comptabilité, les contrats et plusieurs utilisateurs par agence. On
            préfère te le dire maintenant.
          </p>
          <p className="mt-3 text-texte-doux">
            Le passage au plan Agence se fait pour l&apos;instant avec nous directement : {site.contact}.
          </p>
        </div>
      </section>

      <div className="mt-12 text-center">
        <Link href="/inscription" className={cls.cta}>
          Créer mon agence gratuitement
        </Link>
      </div>
    </main>
  );
}
