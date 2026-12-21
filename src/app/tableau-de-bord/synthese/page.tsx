import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { BadgeStatut, EnTete, Squelette, Vide, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { lireEcheancesDuMois, trierParUrgence } from "@/lib/donnees";
import { cleMois, decalerMois, lireMois, moisCourant } from "@/lib/dates";
import { formaterMois, formaterMontant } from "@/lib/format";
import { LIBELLES_MOYEN, MOYENS_PAIEMENT, type MoyenPaiement } from "@/lib/types";
import { BoutonImprimer } from "./imprimer";

export const metadata: Metadata = { title: "Synthèse du mois" };

export default function PageSynthese({ searchParams }: PageProps<"/tableau-de-bord/synthese">) {
  return (
    <Suspense fallback={<Squelette lignes={6} />}>
      <Synthese searchParams={searchParams} />
    </Suspense>
  );
}

function taux(encaisse: number, attendu: number) {
  return attendu > 0 ? Math.round((encaisse / attendu) * 100) : 0;
}

async function Synthese({ searchParams }: { searchParams: PageProps<"/tableau-de-bord/synthese">["searchParams"] }) {
  const { supabase } = await exigerUtilisateur();
  const sp = await searchParams;
  const mois = lireMois(sp.mois);
  const courant = moisCourant();
  const precedent = decalerMois(mois, -1);

  // Mêmes échéances que « Ce mois-ci » : créées au besoin, jusqu'au mois prochain.
  if (mois <= decalerMois(courant, 1)) {
    await supabase.rpc("generer_echeances", { p_mois: mois });
  }

  const [lignesBrutes, lignesAvant, { count: nbBiens }, { data: bauxActifs }] = await Promise.all([
    lireEcheancesDuMois(supabase, mois),
    lireEcheancesDuMois(supabase, precedent),
    supabase.from("biens").select("id", { count: "exact", head: true }),
    supabase.from("baux").select("bien_id").is("fin", null),
  ]);
  const ids = lignesBrutes.map((l) => l.id).filter((id): id is string => Boolean(id));
  const { data: paiements } = ids.length
    ? await supabase.from("paiements_loyer").select("montant, moyen, echeance_id").in("echeance_id", ids)
    : { data: [] };

  const navMois = (
    <nav aria-label="Changer de mois" className="pas-a-l-impression flex items-center gap-1">
      <Link href={`?mois=${cleMois(precedent)}`} className={`${cls.secondaire} w-11 px-0`} aria-label="Mois précédent">
        <ChevronLeft aria-hidden="true" className="size-5" />
      </Link>
      {mois !== courant ? (
        <Link href="/tableau-de-bord/synthese" className={`${cls.secondaire} px-3`}>
          Ce mois-ci
        </Link>
      ) : null}
      <Link href={`?mois=${cleMois(decalerMois(mois, 1))}`} className={`${cls.secondaire} w-11 px-0`} aria-label="Mois suivant">
        <ChevronRight aria-hidden="true" className="size-5" />
      </Link>
      <BoutonImprimer />
    </nav>
  );
  const sousTitre = <span className="inline-block first-letter:uppercase">{formaterMois(mois)}</span>;

  if ((nbBiens ?? 0) === 0 || lignesBrutes.length === 0) {
    return (
      <>
        <EnTete titre="Synthèse du mois" sousTitre={sousTitre} actions={navMois} />
        <Vide
          titre="Rien à résumer pour ce mois"
          texte={
            (nbBiens ?? 0) === 0
              ? "Ajoute tes biens et leurs baux : la synthèse se remplit avec les loyers du mois."
              : "Aucun loyer n'était attendu ce mois-là."
          }
          actions={
            <Link href="/tableau-de-bord" className={cls.secondaire}>
              Aller à Ce mois-ci
            </Link>
          }
        />
      </>
    );
  }

  const lignes = trierParUrgence(lignesBrutes);
  const attendu = lignes.reduce((s, l) => s + (l.montant_du ?? 0), 0);
  const encaisse = lignes.reduce((s, l) => s + (l.total_paye ?? 0), 0);
  const reste = attendu - encaisse;
  const t = taux(encaisse, attendu);

  const attenduAvant = lignesAvant.reduce((s, l) => s + (l.montant_du ?? 0), 0);
  const encaisseAvant = lignesAvant.reduce((s, l) => s + (l.total_paye ?? 0), 0);
  const tAvant = lignesAvant.length ? taux(encaisseAvant, attenduAvant) : null;
  const ecart = tAvant === null ? null : t - tAvant;

  const compte = (statut: string) => lignes.filter((l) => l.statut === statut).length;
  const nbRetard = compte("en_retard");
  const nbPartiel = compte("partielle");
  const nbPaye = compte("payee");
  const nbAVenir = compte("a_venir");

  // Encaissé par moyen de paiement
  const parMoyen = new Map<MoyenPaiement, number>(MOYENS_PAIEMENT.map((m) => [m, 0]));
  for (const p of paiements ?? []) {
    const m = p.moyen as MoyenPaiement;
    if (parMoyen.has(m)) parMoyen.set(m, (parMoyen.get(m) ?? 0) + p.montant);
  }

  // Par propriétaire
  type LigneProprio = { nom: string; loyers: number; attendu: number; encaisse: number };
  const proprios = new Map<string, LigneProprio>();
  for (const l of lignes) {
    const cle = l.proprietaire_id ?? "?";
    const p = proprios.get(cle) ?? { nom: l.proprietaire_nom ?? "Sans propriétaire", loyers: 0, attendu: 0, encaisse: 0 };
    p.loyers += 1;
    p.attendu += l.montant_du ?? 0;
    p.encaisse += l.total_paye ?? 0;
    proprios.set(cle, p);
  }
  const listeProprios = [...proprios.values()].sort((a, b) => b.attendu - b.encaisse - (a.attendu - a.encaisse));

  const aEncaisser = lignes.filter((l) => (l.reste_du ?? 0) > 0);
  const loues = new Set((bauxActifs ?? []).map((b) => b.bien_id)).size;
  const libres = Math.max(0, (nbBiens ?? 0) - loues);

  return (
    <>
      <EnTete titre="Synthèse du mois" sousTitre={sousTitre} actions={navMois} />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-bordure bg-bordure lg:grid-cols-4">
        <Chiffre libelle="Attendu" valeur={formaterMontant(attendu)} detail={`${lignes.length} loyer${lignes.length > 1 ? "s" : ""}`} />
        <Chiffre libelle="Encaissé" valeur={formaterMontant(encaisse)} detail={`${nbPaye} soldé${nbPaye > 1 ? "s" : ""}`} />
        <Chiffre
          libelle="Reste à encaisser"
          valeur={formaterMontant(reste)}
          detail={`${nbRetard} en retard, ${nbPartiel} partiel${nbPartiel > 1 ? "s" : ""}, ${nbAVenir} à venir`}
          ton={nbRetard > 0 ? "danger" : undefined}
        />
        <Chiffre
          libelle="Taux d'encaissement"
          valeur={`${t} %`}
          detail={
            ecart === null
              ? "Pas de mois précédent à comparer"
              : ecart === 0
                ? `Comme ${formaterMois(precedent)}`
                : `${ecart > 0 ? "+" : "−"}${Math.abs(ecart)} points par rapport à ${formaterMois(precedent)}`
          }
        />
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Bloc titre="Par moyen de paiement" sousTitre="Ce qui a été encaissé sur les loyers du mois.">
          {encaisse === 0 ? (
            <p className="text-sm text-texte-doux">Aucun paiement noté pour ce mois.</p>
          ) : (
            <ul className="space-y-3">
              {MOYENS_PAIEMENT.map((m) => {
                const montant = parMoyen.get(m) ?? 0;
                const part = encaisse > 0 ? Math.round((montant / encaisse) * 100) : 0;
                return (
                  <li key={m}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-semibold">{LIBELLES_MOYEN[m]}</span>
                      <span className="chiffres">
                        <span className="font-bold">{formaterMontant(montant)}</span>
                        <span className="text-texte-doux"> ({part} %)</span>
                      </span>
                    </div>
                    <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-sm bg-surface-2">
                      <span className="block h-full bg-accent" style={{ width: `${part}%` }} />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Bloc>

        <Bloc titre="Occupation" sousTitre="Les logements aujourd'hui, loués ou libres.">
          <p>
            <span className="chiffres text-3xl font-extrabold">{loues}</span>
            <span className="text-texte-doux"> loué{loues > 1 ? "s" : ""} sur {nbBiens ?? 0}</span>
          </p>
          <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-sm bg-surface-2">
            <span className="block h-full bg-accent" style={{ width: `${taux(loues, nbBiens ?? 0)}%` }} />
          </span>
          <p className="mt-3 text-sm text-texte-doux">
            {libres === 0 ? (
              "Aucun logement libre."
            ) : (
              <>
                {libres} logement{libres > 1 ? "s" : ""} libre{libres > 1 ? "s" : ""}.{" "}
                <Link href="/tableau-de-bord/annonces" className={`${cls.lien} pas-a-l-impression`}>
                  Les publier en annonce
                </Link>
              </>
            )}
          </p>
        </Bloc>
      </div>

      <Bloc titre="Par propriétaire" sousTitre="Ce que tu pourras leur reverser, et ce qui manque encore." className="mt-6">
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="border-b border-bordure text-texte-doux">
              <tr>
                <th scope="col" className="px-5 py-2 font-semibold">Propriétaire</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Attendu</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Encaissé</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">Reste</th>
                <th scope="col" className="px-5 py-2 text-right font-semibold">Taux</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bordure">
              {listeProprios.map((p) => (
                <tr key={p.nom}>
                  <th scope="row" className="px-5 py-3 font-semibold">
                    {p.nom}
                    <span className="block text-xs font-normal text-texte-doux">
                      {p.loyers} loyer{p.loyers > 1 ? "s" : ""}
                    </span>
                  </th>
                  <td className="chiffres px-3 py-3 text-right">{formaterMontant(p.attendu)}</td>
                  <td className="chiffres px-3 py-3 text-right font-semibold">{formaterMontant(p.encaisse)}</td>
                  <td className={`chiffres px-3 py-3 text-right ${p.attendu - p.encaisse > 0 ? "text-danger" : "text-texte-doux"}`}>
                    {formaterMontant(p.attendu - p.encaisse)}
                  </td>
                  <td className="chiffres px-5 py-3 text-right">{taux(p.encaisse, p.attendu)} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Bloc>

      <Bloc titre="Reste à encaisser" sousTitre="Les loyers pas encore soldés, les retards d'abord." className="mt-6">
        {aEncaisser.length ? (
          <ul className="-mx-5 divide-y divide-bordure border-t border-bordure">
            {aEncaisser.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{l.locataire_nom}</span>
                  <span className="block truncate text-texte-doux">{l.bien_nom}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="chiffres font-bold">{formaterMontant(l.reste_du)}</span>
                  <BadgeStatut statut={l.statut} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-succes">Tous les loyers du mois sont soldés.</p>
        )}
        {aEncaisser.length ? (
          <Link
            href={`/tableau-de-bord?${mois !== courant ? `mois=${cleMois(mois)}&` : ""}filtre=en_retard`}
            className={`${cls.lien} pas-a-l-impression mt-4 inline-flex min-h-11 items-center text-sm`}
          >
            Relancer depuis Ce mois-ci
          </Link>
        ) : null}
      </Bloc>
    </>
  );
}

function Chiffre({ libelle, valeur, detail, ton }: { libelle: string; valeur: string; detail: ReactNode; ton?: "danger" }) {
  return (
    <div className="bg-surface px-4 py-4">
      <dt className="text-sm text-texte-doux">{libelle}</dt>
      <dd className={`chiffres mt-1 text-xl font-extrabold tracking-tight sm:text-2xl ${ton === "danger" ? "text-danger" : ""}`}>
        {valeur}
      </dd>
      <dd className="mt-1 text-xs text-texte-doux">{detail}</dd>
    </div>
  );
}

function Bloc({
  titre,
  sousTitre,
  className = "",
  children,
}: {
  titre: string;
  sousTitre: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={titre} className={`${cls.carte} p-5 ${className}`}>
      <h2 className="text-lg font-bold">{titre}</h2>
      <p className="mb-4 mt-0.5 text-sm text-texte-doux">{sousTitre}</p>
      {children}
    </section>
  );
}
