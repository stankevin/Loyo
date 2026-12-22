import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cls } from "@/components/ui";
import { exigerAdmin, lirePaiements } from "@/lib/admin";
import { formaterArgent, formaterJour } from "@/lib/abonnement";
import { aujourdhui } from "@/lib/dates";
import { formaterMois } from "@/lib/format";
import { BadgePaiement } from "../ui";

export const metadata: Metadata = { title: "Paiements" };

export default async function PagePaiements() {
  const { supabase } = await exigerAdmin();
  await connection();
  const paiements = await lirePaiements(supabase);
  const jour = aujourdhui();
  const mois = `${jour.slice(0, 7)}-01`;
  const d = new Date(`${mois}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - 1);
  const precedent = d.toISOString().slice(0, 10);

  const total = (debut: string, fin: string | null, devise: string) =>
    paiements
      .filter((p) => p.statut === "valide" && p.devise === devise && p.paye_le.slice(0, 10) >= debut && (!fin || p.paye_le.slice(0, 10) < fin))
      .reduce((s, p) => s + Number(p.montant), 0);
  const xofCeMois = total(mois, null, "XOF");
  const xofAvant = total(precedent, mois, "XOF");

  return (
    <>
      <h1 className="mb-5 text-[1.75rem] leading-tight sm:text-3xl">Paiements</h1>

      <dl className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-bordure bg-bordure">
        {[
          [`Ce mois-ci (${formaterMois(mois)})`, total(mois, null, "USD"), xofCeMois],
          [`Mois précédent (${formaterMois(precedent)})`, total(precedent, mois, "USD"), xofAvant],
        ].map(([libelle, usd, xof]) => (
          <div key={String(libelle)} className="bg-surface px-4 py-4">
            <dt className="text-sm text-texte-doux">{libelle}</dt>
            <dd className="chiffres mt-1 text-2xl font-extrabold">{formaterArgent(Number(usd), "USD")}</dd>
            {Number(xof) > 0 ? <dd className="chiffres text-sm text-texte-doux">+ {formaterArgent(Number(xof), "XOF")}</dd> : null}
          </div>
        ))}
      </dl>

      {paiements.length === 0 ? (
        <div className={`${cls.carte} px-5 py-10 text-center`}>
          <p className="font-bold">Aucun paiement pour l&apos;instant</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-texte-doux">
            Quand une agence te paie, ouvre sa fiche et clique « Activer 30 jours » avec la référence du paiement : il apparaîtra ici.
          </p>
          <Link href="/admin/utilisateurs" className={`${cls.secondaire} mt-5`}>
            Voir les utilisateurs
          </Link>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border border-bordure bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-bordure text-texte-doux">
                <tr>
                  {["Date", "Client", "Montant", "Devise", "Fournisseur", "Référence", "Statut"].map((t) => (
                    <th key={t} scope="col" className={`px-3 py-2.5 font-semibold ${t === "Montant" ? "text-right" : ""}`}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {paiements.map((p) => (
                  <tr key={p.id}>
                    <td className="chiffres whitespace-nowrap px-3 py-2.5">{formaterJour(p.paye_le)}</td>
                    <td className="max-w-56 truncate px-3 py-2.5 font-semibold">
                      {p.user_id ? (
                        <Link href={`/admin/utilisateurs/${p.user_id}`} className="hover:underline">
                          {p.agence}
                        </Link>
                      ) : (
                        <span title="Compte supprimé">{p.agence}</span>
                      )}
                    </td>
                    <td className="chiffres whitespace-nowrap px-3 py-2.5 text-right font-semibold">{formaterArgent(Number(p.montant), p.devise)}</td>
                    <td className="px-3 py-2.5">{p.devise === "XOF" ? "FCFA" : p.devise}</td>
                    <td className="px-3 py-2.5 capitalize">{p.fournisseur}</td>
                    <td className="chiffres max-w-48 truncate px-3 py-2.5" title={p.reference}>{p.reference}</td>
                    <td className="px-3 py-2.5"><BadgePaiement statut={p.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-2 md:hidden">
            {paiements.map((p) => (
              <li key={p.id} className={`${cls.carte} p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="chiffres text-lg font-extrabold">{formaterArgent(Number(p.montant), p.devise)}</p>
                    <p className="truncate text-sm font-semibold">{p.agence}</p>
                  </div>
                  <BadgePaiement statut={p.statut} />
                </div>
                <p className="mt-2 text-xs text-texte-doux">
                  {formaterJour(p.paye_le)}, <span className="capitalize">{p.fournisseur}</span>, réf. <span className="chiffres">{p.reference}</span>
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
