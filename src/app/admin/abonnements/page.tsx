import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cls } from "@/components/ui";
import { exigerAdmin, lireUtilisateurs } from "@/lib/admin";
import { ETATS, PRIX_PLAN, estPayant, etatAbonnement, formaterArgent, formaterJour, joursEntre, type EtatAbonnement } from "@/lib/abonnement";
import { aujourdhui } from "@/lib/dates";
import { ActionsAbonnement } from "../actions-client";
import { BadgeEtat } from "../ui";

export const metadata: Metadata = { title: "Abonnements" };

export default async function PageAbonnements({ searchParams }: PageProps<"/admin/abonnements">) {
  const { supabase } = await exigerAdmin();
  await connection();
  const sp = await searchParams;
  const choix = typeof sp.etat === "string" && ETATS.some((e) => e.cle === sp.etat) ? (sp.etat as EtatAbonnement) : null;
  const jour = aujourdhui();
  const tous = (await lireUtilisateurs(supabase)).map((u) => ({ ...u, etat: etatAbonnement(u, jour) }));
  const compte = (e: EtatAbonnement) => tous.filter((u) => u.etat === e).length;
  const payants = tous.filter((u) => estPayant(u.etat)).length;
  const mrr = payants * PRIX_PLAN.pro.montant;

  // Par défaut : ce qui demande de l'attention d'abord.
  const ordre: EtatAbonnement[] = ["expire_bientot", "expire", "essai", "actif", "suspendu", "inactif"];
  const liste = (choix ? tous.filter((u) => u.etat === choix) : tous).sort(
    (a, b) => ordre.indexOf(a.etat) - ordre.indexOf(b.etat) || (a.fin ?? "9999").localeCompare(b.fin ?? "9999"),
  );

  return (
    <>
      <h1 className="mb-5 text-[1.75rem] leading-tight sm:text-3xl">Abonnements</h1>

      <div className={`${cls.carte} mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-4`}>
        <p className="text-sm text-texte-doux">Revenu mensuel récurrent, estimé</p>
        <p>
          <span className="chiffres text-2xl font-extrabold">{formaterArgent(mrr, "USD")}</span>
          <span className="text-sm text-texte-doux"> par mois, estimé : {payants} abonné{payants > 1 ? "s" : ""} payant{payants > 1 ? "s" : ""} × {formaterArgent(PRIX_PLAN.pro.montant, "USD")}</span>
        </p>
      </div>

      <nav aria-label="Filtrer par état" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Puce href="/admin/abonnements" actif={!choix} libelle="Tous" n={tous.length} />
        {ETATS.map((e) => (
          <Puce key={e.cle} href={`/admin/abonnements?etat=${e.cle}`} actif={choix === e.cle} libelle={e.libelle} n={compte(e.cle)} />
        ))}
      </nav>

      {liste.length === 0 ? (
        <div className={`${cls.carte} px-5 py-10 text-center`}>
          <p className="font-bold">Aucun abonnement dans cet état</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-texte-doux">
            {tous.length === 0 ? "Les agences apparaîtront ici dès leur inscription." : "Choisis un autre état ci-dessus."}
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {liste.map((u) => {
            const reste = u.fin ? joursEntre(jour, u.fin) : null;
            return (
              <li key={u.user_id} className={`${cls.carte} p-4`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/admin/utilisateurs/${u.user_id}`} className="block truncate font-semibold hover:underline">
                      {u.nom_agence}
                    </Link>
                    <p className="truncate text-sm text-texte-doux">
                      {u.email}
                      {u.fin ? (
                        <>
                          {" "}· fin le <span className="chiffres">{formaterJour(u.fin)}</span>
                          {reste !== null ? (reste >= 0 ? ` (dans ${reste} j)` : ` (il y a ${-reste} j)`) : ""}
                        </>
                      ) : null}
                    </p>
                  </div>
                  <BadgeEtat etat={u.etat} />
                </div>
                <div className="mt-3">
                  <ActionsAbonnement cible={u.user_id} agence={u.nom_agence} plan={u.plan} fin={u.fin} compact />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Puce({ href, actif, libelle, n }: { href: string; actif: boolean; libelle: string; n: number }) {
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded border px-3 text-sm font-semibold ${
        actif ? "border-accent bg-accent-doux text-texte" : "border-bordure bg-surface text-texte-doux hover:text-texte"
      }`}
    >
      {libelle}
      <span className="chiffres text-xs">{n}</span>
    </Link>
  );
}
