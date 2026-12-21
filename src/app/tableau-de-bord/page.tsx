import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, House, TrendingUp, Wallet } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { BadgeStatut, EnTete, Squelette, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { lireEcheancesDuMois, lireProfil, trierParUrgence } from "@/lib/donnees";
import { aujourdhui, cleMois, decalerMois, lireMois, moisCourant } from "@/lib/dates";
import { formaterDateCourte, formaterMois, formaterMontant, formaterNombre } from "@/lib/format";
import { lienWhatsApp, messageRelance } from "@/lib/whatsapp";
import { ActionsLigne } from "./encaisser";
import { BoutonExemple } from "./exemple";

export const metadata: Metadata = { title: "Ce mois-ci" };

const FILTRES = [
  { cle: "tout", libelle: "Tout" },
  { cle: "en_retard", libelle: "En retard" },
  { cle: "partielle", libelle: "Partiel" },
  { cle: "payee", libelle: "Payé" },
  { cle: "a_venir", libelle: "À venir" },
] as const;
type CleFiltre = (typeof FILTRES)[number]["cle"];

export default function PageCeMois({ searchParams }: PageProps<"/tableau-de-bord">) {
  return (
    <Suspense fallback={<Squelette lignes={6} />}>
      <CeMois searchParams={searchParams} />
    </Suspense>
  );
}

async function CeMois({ searchParams }: { searchParams: PageProps<"/tableau-de-bord">["searchParams"] }) {
  const { supabase, utilisateur } = await exigerUtilisateur();
  const sp = await searchParams;
  const mois = lireMois(sp.mois);
  const filtre: CleFiltre = FILTRES.some((f) => f.cle === sp.filtre) ? (sp.filtre as CleFiltre) : "tout";
  const courant = moisCourant();

  // Crée les échéances du mois affiché (sans doublon), jusqu'au mois prochain.
  if (mois <= decalerMois(courant, 1)) {
    await supabase.rpc("generer_echeances", { p_mois: mois });
  }

  const [profil, lignesBrutes, { count: nbBiens }] = await Promise.all([
    lireProfil(supabase, utilisateur.id),
    lireEcheancesDuMois(supabase, mois),
    supabase.from("biens").select("id", { count: "exact", head: true }),
  ]);

  const titreMois = formaterMois(mois);
  const navMois = (
    <nav aria-label="Changer de mois" className="flex items-center gap-1">
      <Link href={`?mois=${cleMois(decalerMois(mois, -1))}`} className={`${cls.secondaire} w-11 px-0`} aria-label="Mois précédent">
        <ChevronLeft aria-hidden="true" className="size-5" />
      </Link>
      {mois !== courant ? (
        <Link href="/tableau-de-bord" className={`${cls.secondaire} px-3`}>
          Ce mois-ci
        </Link>
      ) : null}
      <Link href={`?mois=${cleMois(decalerMois(mois, 1))}`} className={`${cls.secondaire} w-11 px-0`} aria-label="Mois suivant">
        <ChevronRight aria-hidden="true" className="size-5" />
      </Link>
    </nav>
  );

  // État vide : aucune donnée encore.
  if ((nbBiens ?? 0) === 0) {
    return (
      <>
        <EnTete titre="Ce mois-ci" sousTitre={`${profil.nomAgence} · ${titreMois}`} />
        <section className={`${cls.carte} px-5 py-10 sm:px-10`}>
          <span className="grid size-12 place-items-center rounded-2xl bg-accent-doux text-accent">
            <House aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-5 text-xl font-semibold">Commence par ton premier bien</h2>
          <p className="mt-2 max-w-md text-sm text-texte-doux">
            Ajoute un bien, son propriétaire et son locataire : Loyo crée chaque mois les loyers à encaisser et te
            montre qui est en retard.
          </p>
          <p className="mt-2 max-w-md text-sm text-texte-doux">
            Tu veux d&apos;abord voir à quoi ça ressemble ? Charge l&apos;exemple d&apos;une agence fictive de Cocody,
            avec 8 biens et 3 mois de loyers. Tu pourras tout supprimer ensuite.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/tableau-de-bord/biens/nouveau" className={`${cls.cta} min-h-11 text-sm`}>
              Ajouter mon premier bien
            </Link>
            <BoutonExemple />
          </div>
        </section>
      </>
    );
  }

  const lignes = trierParUrgence(lignesBrutes);
  const attendu = lignes.reduce((s, l) => s + (l.montant_du ?? 0), 0);
  const encaisse = lignes.reduce((s, l) => s + (l.total_paye ?? 0), 0);
  const retards = lignes.filter((l) => l.statut === "en_retard");
  const montantRetard = retards.reduce((s, l) => s + (l.reste_du ?? 0), 0);
  const taux = attendu > 0 ? Math.round((encaisse / attendu) * 100) : 0;
  const compte = (cle: CleFiltre) => (cle === "tout" ? lignes.length : lignes.filter((l) => l.statut === cle).length);
  const visibles = filtre === "tout" ? lignes : lignes.filter((l) => l.statut === filtre);
  const jour = aujourdhui();
  const paramMois = mois !== courant ? `mois=${cleMois(mois)}&` : "";

  return (
    <>
      <EnTete titre="Ce mois-ci" sousTitre={<span className="inline-block first-letter:uppercase">{titreMois}</span>} actions={navMois} />

      {/* Les 4 chiffres */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Chiffre
          icone={<Wallet className="size-4" />}
          teinte="bg-surface-2 text-texte-doux"
          libelle="Attendu"
          valeur={formaterMontant(attendu)}
          detail={`${lignes.length} loyer${lignes.length > 1 ? "s" : ""}`}
        />
        <Chiffre
          icone={<CheckCircle2 className="size-4" />}
          teinte="bg-succes-doux text-succes"
          libelle="Encaissé"
          valeur={formaterMontant(encaisse)}
          detail={`Reste ${formaterMontant(attendu - encaisse)}`}
        />
        <Chiffre
          icone={<CircleAlert className="size-4" />}
          teinte="bg-danger-doux text-danger"
          libelle="En retard"
          valeur={formaterMontant(montantRetard)}
          detail={`${retards.length} locataire${retards.length > 1 ? "s" : ""}`}
          ton={retards.length > 0 ? "danger" : undefined}
        />
        <Chiffre
          icone={<TrendingUp className="size-4" />}
          teinte="bg-alerte-doux text-alerte"
          libelle="Taux d'encaissement"
          valeur={`${taux} %`}
          detail="du montant attendu"
        />
      </dl>

      <div className={`${cls.carte} mt-3 px-4 py-3.5`}>
        <div className="flex items-center justify-between text-sm">
          <span className="text-texte-doux">Objectif du mois</span>
          <span className="chiffres font-semibold text-accent">{taux} %</span>
        </div>
        <Jauge taux={taux} />
      </div>

      {/* Filtres */}
      <nav aria-label="Filtrer par statut" className="-mx-4 mt-6 overflow-x-auto px-4">
        <ul className="flex gap-2">
          {FILTRES.map((f) => {
            const actif = f.cle === filtre;
            return (
              <li key={f.cle}>
                <Link
                  href={`?${paramMois}filtre=${f.cle}`}
                  aria-current={actif ? "true" : undefined}
                  scroll={false}
                  className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${
                    actif ? "bg-accent text-sur-accent" : "bg-surface-2 text-texte-doux hover:text-texte"
                  }`}
                >
                  {f.libelle}
                  <span className="chiffres text-xs opacity-80">{compte(f.cle)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* La liste */}
      {lignes.length === 0 ? (
        <p className={`${cls.carte} mt-4 px-5 py-8 text-center text-sm text-texte-doux`}>
          Aucun loyer pour {titreMois}. Les échéances sont créées à partir des baux en cours ce mois-là.
        </p>
      ) : visibles.length === 0 ? (
        <p className={`${cls.carte} mt-4 px-5 py-8 text-center text-sm text-texte-doux`}>Aucun loyer dans ce filtre.</p>
      ) : (
        <ul className={`${cls.carte} mt-4 divide-y divide-bordure`}>
          {visibles.map((l) => {
            const nonPaye = l.statut !== "payee";
            const lien = lienWhatsApp(
              l.locataire_telephone,
              messageRelance({
                locataire: l.locataire_nom ?? "",
                mois,
                montant: l.reste_du ?? 0,
                bien: l.bien_nom ?? "",
                agence: profil.nomAgence,
              }),
            );
            return (
              <li key={l.id} className="px-4 py-4 sm:px-5">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold ${TEINTES[l.statut ?? "a_venir"] ?? TEINTES.a_venir}`}
                  >
                    {initiales(l.locataire_nom)}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{l.locataire_nom}</p>
                      <BadgeStatut statut={l.statut} />
                    </div>
                    <p className="mt-0.5 truncate text-sm text-texte-doux">
                      <Link href={`/tableau-de-bord/biens/${l.bien_id}`} className="hover:underline">
                        {l.bien_nom}
                      </Link>{" "}
                      · {l.bien_quartier} · échéance le {formaterDateCourte(l.date_limite ?? jour)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="chiffres font-semibold">{formaterMontant(nonPaye ? l.reste_du : l.montant_du)}</p>
                    <p className="chiffres text-xs text-texte-doux">
                      {nonPaye ? `reste sur ${formaterNombre(l.montant_du)}` : "soldé"}
                    </p>
                  </div>
                  </div>
                </div>
                {nonPaye ? (
                  <div className="mt-3 sm:pl-[3.25rem]">
                    <ActionsLigne
                      echeanceId={l.id as string}
                      reste={l.reste_du ?? 0}
                      aujourdhui={jour}
                      lienRelance={lien}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

const TEINTES: Record<string, string> = {
  en_retard: "bg-danger-doux text-danger",
  partielle: "bg-alerte-doux text-alerte",
  payee: "bg-succes-doux text-succes",
  a_venir: "bg-surface-2 text-texte-doux",
};

function initiales(nom: string | null | undefined) {
  const mots = (nom ?? "").trim().split(/\s+/).filter(Boolean);
  return ((mots[0]?.[0] ?? "") + (mots[1]?.[0] ?? "")).toUpperCase() || "?";
}

function Chiffre({
  icone,
  teinte,
  libelle,
  valeur,
  detail,
  ton,
}: {
  icone: ReactNode;
  teinte: string;
  libelle: string;
  valeur: string;
  detail: ReactNode;
  ton?: "danger";
}) {
  return (
    <div className={`${cls.carte} flex flex-col p-4`}>
      <span aria-hidden="true" className={`grid size-8 place-items-center rounded-lg ${teinte}`}>
        {icone}
      </span>
      <dt className="order-3 mt-0.5 text-xs font-medium text-texte-doux">{libelle}</dt>
      <dd className={`chiffres order-2 mt-3 font-titre text-lg font-bold sm:text-xl ${ton === "danger" ? "text-danger" : ""}`}>
        {valeur}
      </dd>
      <dd className="chiffres order-4 mt-1 text-xs text-texte-doux">{detail}</dd>
    </div>
  );
}

function Jauge({ taux }: { taux: number }) {
  return (
    <span className="mt-2.5 block h-2 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
      <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.min(100, taux)}%` }} />
    </span>
  );
}
