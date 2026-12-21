import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { SymboleLoyo } from "@/components/logo";
import { BadgeStatut, cls } from "@/components/ui";
import { supabaseConfigure } from "@/lib/supabase/config";
import { creerClientPublic } from "@/lib/supabase/public";
import { cleMois, decalerMois, lireMois, moisCourant } from "@/lib/dates";
import { formaterMois, formaterMontant } from "@/lib/format";

// Lien secret : jamais indexé, jamais transmis dans l'en-tête Referer.
export const metadata: Metadata = {
  title: "Rapport des loyers",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export default function PageRapport({ params, searchParams }: PageProps<"/rapport/[jeton]">) {
  return (
    <div className="min-h-dvh bg-fond">
      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <Suspense fallback={<div aria-busy="true" className="h-64 rounded-xl bg-surface-2" />}>
          <Rapport params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

function LienInvalide() {
  return (
    <div className={`${cls.carte} px-6 py-12 text-center`}>
      <SymboleLoyo className="mx-auto size-8" />
      <h1 className="mt-4 text-lg font-semibold">Lien invalide ou expiré</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-texte-doux">
        Demande un nouveau lien à ton agence.
      </p>
    </div>
  );
}

async function Rapport({
  params,
  searchParams,
}: {
  params: PageProps<"/rapport/[jeton]">["params"];
  searchParams: PageProps<"/rapport/[jeton]">["searchParams"];
}) {
  // Rendu à chaque visite : les loyers et la date du jour changent.
  await connection();
  const [{ jeton }, sp] = await Promise.all([params, searchParams]);
  if (!supabaseConfigure() || !/^[0-9a-f]{32,128}$/i.test(jeton)) return <LienInvalide />;

  const mois = lireMois(sp.mois);
  const { data, error } = await creerClientPublic().rpc("rapport_proprietaire", { p_jeton: jeton, p_mois: mois });
  if (error || !data?.length) return <LienInvalide />;

  const proprietaire = data[0].proprietaire_nom;
  const agence = data[0].agence_nom;
  const lignes = data.filter((l) => l.bien_nom);
  const du = lignes.reduce((s, l) => s + (l.montant_du ?? 0), 0);
  const encaisse = lignes.reduce((s, l) => s + (l.total_paye ?? 0), 0);
  const courant = moisCourant();

  return (
    <article>
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
            {agence ? `Rapport · ${agence}` : "Rapport des loyers"}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold">{proprietaire}</h1>
          <p className="mt-1 text-texte-doux first-letter:uppercase">{formaterMois(mois)}</p>
        </div>
        <SymboleLoyo className="size-10 shrink-0" />
      </header>

      <nav aria-label="Changer de mois" className="mt-5 flex gap-2 pas-a-l-impression">
        <Link href={`?mois=${cleMois(decalerMois(mois, -1))}`} className={cls.secondaire}>
          <ChevronLeft aria-hidden="true" className="size-4" />
          Mois précédent
        </Link>
        {mois < courant ? (
          <Link href={`?mois=${cleMois(decalerMois(mois, 1))}`} className={cls.secondaire}>
            Mois suivant
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </nav>

      <dl className="mt-6 rounded-3xl bg-profond p-5 text-sur-profond sm:p-6">
        <dt className="text-sm text-profond-doux">Total encaissé</dt>
        <dd className="chiffres mt-1 font-titre text-4xl font-bold">{formaterMontant(encaisse)}</dd>
        <dt className="sr-only">Total dû</dt>
        <dd className="chiffres mt-1 text-sm text-profond-doux">sur {formaterMontant(du)} attendus</dd>
        <dd aria-hidden="true" className="mt-4 h-2 overflow-hidden rounded-full bg-sur-profond/15">
          <span
            className="block h-full rounded-full bg-cta"
            style={{ width: `${du > 0 ? Math.min(100, Math.round((encaisse / du) * 100)) : 0}%` }}
          />
        </dd>
      </dl>

      {lignes.length === 0 ? (
        <p className={`${cls.carte} mt-4 px-5 py-6 text-sm text-texte-doux`}>Aucun bien pour l&apos;instant.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {lignes.map((l, i) => (
            <li key={`${l.bien_nom}-${i}`} className={`${cls.carte} flex items-center justify-between gap-3 px-4 py-3.5`}>
              <div className="min-w-0">
                <p className="font-semibold">{l.bien_nom}</p>
                <p className="text-sm text-texte-doux">{l.quartier}</p>
                {l.montant_du ? (
                  <p className="chiffres mt-1 text-sm">
                    {formaterMontant(l.total_paye)}
                    <span className="text-texte-doux"> sur {formaterMontant(l.montant_du)}</span>
                  </p>
                ) : null}
              </div>
              <BadgeStatut statut={l.statut} />
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-texte-doux">
        <p>Mis à jour en temps réel par ton agence, avec Loyo.</p>
        <p className="pas-a-l-impression">Pour imprimer : menu du navigateur, puis Imprimer.</p>
      </footer>
    </article>
  );
}
