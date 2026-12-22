import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowDown, ArrowUp, Download, Search } from "lucide-react";
import { cls } from "@/components/ui";
import { exigerAdmin, lireUtilisateurs } from "@/lib/admin";
import { ETATS, LIBELLES_PLAN, formaterJour, ilYa } from "@/lib/abonnement";
import { aujourdhui, maintenant as instant } from "@/lib/dates";
import { formaterTelephone } from "@/lib/format";
import { BadgeEtat, ICONE } from "../ui";
import { PAR_PAGE, TRIS, filtrer, lireFiltres, versRecherche, type Filtres, type Tri } from "./filtres";

export const metadata: Metadata = { title: "Utilisateurs" };

export default async function PageUtilisateurs({ searchParams }: PageProps<"/admin/utilisateurs">) {
  const { supabase } = await exigerAdmin();
  await connection();
  const f = lireFiltres(await searchParams);
  const tous = await lireUtilisateurs(supabase);
  const maintenant = instant();
  const liste = filtrer(tous, f, aujourdhui());
  const pages = Math.max(1, Math.ceil(liste.length / PAR_PAGE));
  const page = Math.min(f.page, pages);
  const visibles = liste.slice((page - 1) * PAR_PAGE, page * PAR_PAGE);
  const filtre = Boolean(f.q || f.etat || f.plan);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[1.75rem] leading-tight sm:text-3xl">Utilisateurs</h1>
          <p className="mt-1 text-sm text-texte-doux">
            <span className="chiffres">{liste.length}</span> sur <span className="chiffres">{tous.length}</span> compte{tous.length > 1 ? "s" : ""}
          </p>
        </div>
        <a href={`/admin/utilisateurs/export${versRecherche({ ...f, page: 1 })}`} className={cls.secondaire} download>
          <Download {...ICONE} />
          Exporter en CSV
        </a>
      </div>

      <form method="get" className="grid gap-3 rounded-lg border border-bordure bg-surface p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end">
        <label className="block">
          <span className={cls.libelle}>Recherche</span>
          <span className="relative block">
            <Search {...ICONE} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-texte-doux" />
            <input name="q" defaultValue={f.q} placeholder="Nom, e-mail ou téléphone" className={`${cls.champ} pl-10`} />
          </span>
        </label>
        <label className="block">
          <span className={cls.libelle}>État</span>
          <select name="etat" defaultValue={f.etat} className={cls.champ}>
            <option value="">Tous</option>
            {ETATS.map((e) => (
              <option key={e.cle} value={e.cle}>
                {e.libelle}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={cls.libelle}>Plan</span>
          <select name="plan" defaultValue={f.plan} className={cls.champ}>
            <option value="">Tous</option>
            <option value="pro">Agence</option>
            <option value="gratuit">Découverte</option>
          </select>
        </label>
        <label className="block">
          <span className={cls.libelle}>Trier par</span>
          <select name="tri" defaultValue={f.tri} className={cls.champ}>
            {Object.entries(TRIS).map(([cle, libelle]) => (
              <option key={cle} value={cle}>
                {libelle}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <input type="hidden" name="sens" value={f.sens} />
          <button type="submit" className={`${cls.principal} min-h-12 flex-1`}>
            Filtrer
          </button>
          {filtre ? (
            <Link href="/admin/utilisateurs" className={`${cls.secondaire} min-h-12`}>
              Effacer
            </Link>
          ) : null}
        </div>
      </form>

      {visibles.length === 0 ? (
        <div className={`${cls.carte} mt-4 px-5 py-10 text-center`}>
          <p className="font-bold">{tous.length === 0 ? "Aucun inscrit pour l'instant" : "Aucun compte ne correspond"}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-texte-doux">
            {tous.length === 0
              ? "Les agences apparaîtront ici dès leur inscription sur le site."
              : "Change la recherche ou retire un filtre."}
          </p>
        </div>
      ) : (
        <>
          {/* Ordinateur : tableau */}
          <div className="mt-4 hidden overflow-x-auto rounded-lg border border-bordure bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-bordure text-texte-doux">
                <tr>
                  <EnTeteTri f={f} tri="nom" libelle="Agence" />
                  <th scope="col" className="px-3 py-2.5 font-semibold">Téléphone</th>
                  <EnTeteTri f={f} tri="inscription" libelle="Inscription" />
                  <EnTeteTri f={f} tri="connexion" libelle="Dernière activité" />
                  <th scope="col" className="px-3 py-2.5 font-semibold">Plan</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">État</th>
                  <EnTeteTri f={f} tri="biens" libelle="Biens" droite />
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {visibles.map((u) => (
                  <tr key={u.user_id} className="hover:bg-surface-2">
                    <th scope="row" className="max-w-64 px-3 py-2.5 font-normal">
                      <Link href={`/admin/utilisateurs/${u.user_id}`} className="block truncate font-semibold hover:underline">
                        {u.nom_agence}
                      </Link>
                      <span className="block truncate text-xs text-texte-doux">{u.email}</span>
                    </th>
                    <td className="chiffres whitespace-nowrap px-3 py-2.5">{u.telephone ? formaterTelephone(u.telephone) : <span className="text-texte-doux">—</span>}</td>
                    <td className="chiffres whitespace-nowrap px-3 py-2.5">{formaterJour(u.inscrit_le)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5" title={u.trace ?? undefined}>{ilYa(u.trace, maintenant)}</td>
                    <td className="px-3 py-2.5">{LIBELLES_PLAN[u.plan] ?? u.plan}</td>
                    <td className="px-3 py-2.5"><BadgeEtat etat={u.etat} /></td>
                    <td className="chiffres px-3 py-2.5 text-right">{u.nb_biens}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Téléphone : cartes */}
          <ul className="mt-4 space-y-2 md:hidden">
            {visibles.map((u) => (
              <li key={u.user_id}>
                <Link href={`/admin/utilisateurs/${u.user_id}`} className={`${cls.carte} block p-4 hover:bg-surface-2`}>
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{u.nom_agence}</span>
                      <span className="block truncate text-sm text-texte-doux">{u.email}</span>
                    </span>
                    <BadgeEtat etat={u.etat} />
                  </span>
                  <span className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-texte-doux">
                    <span>Inscrit le <span className="chiffres text-texte">{formaterJour(u.inscrit_le)}</span></span>
                    <span>Activité : <span className="text-texte">{ilYa(u.trace, maintenant)}</span></span>
                    <span>Plan <span className="text-texte">{LIBELLES_PLAN[u.plan] ?? u.plan}</span></span>
                    <span><span className="chiffres text-texte">{u.nb_biens}</span> bien{u.nb_biens > 1 ? "s" : ""}</span>
                    {u.telephone ? <span className="chiffres col-span-2 text-texte">{formaterTelephone(u.telephone)}</span> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {pages > 1 ? (
            <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3 text-sm">
              {page > 1 ? (
                <Link href={versRecherche({ ...f, page: page - 1 })} className={cls.secondaire}>Précédent</Link>
              ) : <span />}
              <span className="chiffres text-texte-doux">Page {page} sur {pages}</span>
              {page < pages ? (
                <Link href={versRecherche({ ...f, page: page + 1 })} className={cls.secondaire}>Suivant</Link>
              ) : <span />}
            </nav>
          ) : null}
        </>
      )}
    </>
  );
}

function EnTeteTri({ f, tri, libelle, droite }: { f: Filtres; tri: Tri; libelle: string; droite?: boolean }) {
  const actif = f.tri === tri;
  const sens = actif && f.sens === "desc" ? "asc" : "desc";
  return (
    <th scope="col" aria-sort={actif ? (f.sens === "asc" ? "ascending" : "descending") : undefined} className={`px-3 py-1 font-semibold ${droite ? "text-right" : ""}`}>
      <Link href={versRecherche({ ...f, tri, sens, page: 1 })} className={`inline-flex min-h-9 items-center gap-1 hover:text-texte ${actif ? "text-texte" : ""}`}>
        {libelle}
        {actif ? f.sens === "asc" ? <ArrowUp size={14} strokeWidth={1.75} aria-hidden="true" /> : <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" /> : null}
      </Link>
    </th>
  );
}
