import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CarteAnnonce } from "@/components/annonce-carte";
import { cls } from "@/components/ui";
import { aujourdhui } from "@/lib/dates";
import { formaterMontant } from "@/lib/format";
import { origineDuSite } from "@/lib/origine";
import { supabaseConfigure } from "@/lib/supabase/config";
import { creerClientPublic } from "@/lib/supabase/public";
import { LIBELLES_TYPE_BIEN, TYPES_BIEN, type TypeBien } from "@/lib/types";

// Tous les logements disponibles, toutes agences confondues (fonction annonces_toutes_agences, 0006).
export const metadata: Metadata = {
  title: "Logements à louer à Ouagadougou",
  description:
    "Appartements, studios, villas, magasins et bureaux à louer à Ouagadougou, avec photos, loyer, caution et avance. Écris directement à l'agence sur WhatsApp.",
};

const LOYERS_MAX = [50_000, 100_000, 150_000, 200_000, 300_000, 500_000, 1_000_000] as const;

type Filtres = { quartier: string | null; type: TypeBien | null; loyerMax: number | null };

function un(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

/** Les filtres viennent de l'adresse : on ne garde que des valeurs attendues. */
function lireFiltres(sp: Record<string, string | string[] | undefined>): Filtres {
  const quartier = un(sp.quartier).slice(0, 60);
  const type = un(sp.type);
  const loyer = Number(un(sp.loyer_max));
  return {
    quartier: quartier || null,
    type: (TYPES_BIEN as readonly string[]).includes(type) ? (type as TypeBien) : null,
    loyerMax: (LOYERS_MAX as readonly number[]).includes(loyer) ? loyer : null,
  };
}

export default function PageToutesAnnonces({ searchParams }: PageProps<"/annonces">) {
  return (
    <main>
      <section className="bg-profond text-sur-profond">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-14">
          <h1 className="max-w-3xl text-[2.4rem] leading-[1.05] sm:text-6xl">Logements à louer à Ouagadougou</h1>
          <p className="mt-5 max-w-2xl text-lg text-profond-doux">
            Les logements libres des agences qui tiennent leurs loyers avec Loyo : photos, loyer, caution et avance.
            Pour visiter, tu écris directement à l&apos;agence sur WhatsApp.
          </p>
        </div>
      </section>
      <Suspense fallback={<div aria-busy="true" className="mx-auto h-96 max-w-6xl px-4" />}>
        <Liste searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Liste({ searchParams }: { searchParams: PageProps<"/annonces">["searchParams"] }) {
  await connection();
  const filtres = lireFiltres(await searchParams);
  const filtre = Boolean(filtres.quartier || filtres.type || filtres.loyerMax);

  const client = supabaseConfigure() ? creerClientPublic() : null;
  const [annonces, quartiers, origine] = await Promise.all([
    client
      ? client.rpc("annonces_toutes_agences", {
          p_quartier: filtres.quartier,
          p_type: filtres.type,
          p_loyer_max: filtres.loyerMax,
        })
      : Promise.resolve({ data: [], error: null }),
    client ? client.rpc("quartiers_annonces") : Promise.resolve({ data: [], error: null }),
    origineDuSite(),
  ]);
  const logements = annonces.error ? [] : (annonces.data ?? []);
  const listeQuartiers = quartiers.error ? [] : (quartiers.data ?? []);
  const jour = aujourdhui();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <form method="get" action="/annonces" className="grid gap-3 border-b-2 border-accent pb-6 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <label className="block">
          <span className={cls.libelle}>Quartier</span>
          <select name="quartier" defaultValue={filtres.quartier ?? ""} className={cls.champ}>
            <option value="">Tous les quartiers</option>
            {listeQuartiers.map((q) => (
              <option key={q.quartier} value={q.quartier}>
                {q.quartier} ({q.nombre})
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={cls.libelle}>Type</span>
          <select name="type" defaultValue={filtres.type ?? ""} className={cls.champ}>
            <option value="">Tous les types</option>
            {TYPES_BIEN.map((t) => (
              <option key={t} value={t}>
                {LIBELLES_TYPE_BIEN[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={cls.libelle}>Loyer maximum</span>
          <select name="loyer_max" defaultValue={filtres.loyerMax ?? ""} className={cls.champ}>
            <option value="">Sans limite</option>
            {LOYERS_MAX.map((l) => (
              <option key={l} value={l}>
                {formaterMontant(l)} par mois
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <button type="submit" className={`${cls.principal} min-h-12 flex-1 lg:flex-none`}>
            Filtrer
          </button>
          {filtre ? (
            <Link href="/annonces" className={`${cls.secondaire} min-h-12`}>
              Tout voir
            </Link>
          ) : null}
        </div>
      </form>

      <p role="status" className="mt-6 text-sm font-semibold text-texte-doux">
        {logements.length === 0
          ? filtre
            ? "Aucun logement ne correspond à ces filtres."
            : "Aucun logement en ligne pour l'instant."
          : `${logements.length} logement${logements.length > 1 ? "s" : ""} disponible${logements.length > 1 ? "s" : ""}${
              logements.length === 60 ? " (les 60 plus récents)" : ""
            }`}
      </p>

      {logements.length ? (
        <ul className="mt-6 grid gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {logements.map((l, i) => {
            const lienAgence = `/annonces/${l.agence_page}`;
            return (
              <li key={l.annonce_id}>
                <CarteAnnonce
                  annonce={l}
                  telephone={l.agence_telephone}
                  lienLogement={`${origine}${lienAgence}#logement-${l.annonce_id}`}
                  aujourdhui={jour}
                  agence={{ nom: l.agence_nom, href: lienAgence }}
                  prioritaire={i < 2}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-6 max-w-xl">
          <p className="text-texte-doux">
            {filtre
              ? "Élargis ta recherche : un autre quartier, ou un loyer maximum plus haut."
              : "Les agences publient leurs logements libres ici dès qu'ils se libèrent. Reviens bientôt."}
          </p>
          {filtre ? (
            <Link href="/annonces" className={`${cls.secondaire} mt-4`}>
              Voir tous les logements
            </Link>
          ) : null}
        </div>
      )}

      <aside className="mt-16 border-t-2 border-accent pt-8">
        <h2 className="text-2xl">Tu es une agence ?</h2>
        <p className="mt-2 max-w-xl text-texte-doux">
          Publie tes logements libres ici et sur ta propre page, avec photos, loyer, caution et avance. Les intéressés
          t&apos;écrivent sur WhatsApp.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/inscription" className={cls.principal}>
            Créer mon agence
          </Link>
          <Link href="/#annonces" className={`${cls.lien} inline-flex min-h-11 items-center`}>
            Comment ça marche
          </Link>
        </div>
      </aside>
    </div>
  );
}
