import type { Metadata } from "next";
import Link from "next/link";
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
          <p className="text-sm text-texte-doux">{agence ? `Rapport de ${agence}` : "Rapport des loyers"}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{proprietaire}</h1>
          <p className="mt-1 text-texte-doux first-letter:uppercase">{formaterMois(mois)}</p>
        </div>
        <SymboleLoyo className="size-8 shrink-0" />
      </header>

      <nav aria-label="Changer de mois" className="mt-5 flex gap-2 pas-a-l-impression">
        <Link href={`?mois=${cleMois(decalerMois(mois, -1))}`} className={cls.secondaire}>
          ← Mois précédent
        </Link>
        {mois < courant ? (
          <Link href={`?mois=${cleMois(decalerMois(mois, 1))}`} className={cls.secondaire}>
            Mois suivant →
          </Link>
        ) : null}
      </nav>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-bordure bg-bordure">
        <div className="bg-surface px-4 py-4">
          <dt className="text-xs font-medium text-texte-doux">Total dû</dt>
          <dd className="chiffres mt-1 text-xl font-semibold">{formaterMontant(du)}</dd>
        </div>
        <div className="bg-surface px-4 py-4">
          <dt className="text-xs font-medium text-texte-doux">Total encaissé</dt>
          <dd className="chiffres mt-1 text-xl font-semibold">{formaterMontant(encaisse)}</dd>
        </div>
      </dl>

      {lignes.length === 0 ? (
        <p className={`${cls.carte} mt-4 px-5 py-6 text-sm text-texte-doux`}>Aucun bien pour l&apos;instant.</p>
      ) : (
        <ul className={`${cls.carte} mt-4 divide-y divide-bordure`}>
          {lignes.map((l, i) => (
            <li key={`${l.bien_nom}-${i}`} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="font-medium">{l.bien_nom}</p>
                <p className="text-sm text-texte-doux">{l.quartier}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <BadgeStatut statut={l.statut} />
                {l.montant_du ? (
                  <span className="chiffres text-sm">
                    {formaterMontant(l.total_paye)}
                    <span className="text-texte-doux"> / {formaterMontant(l.montant_du)}</span>
                  </span>
                ) : null}
              </div>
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
