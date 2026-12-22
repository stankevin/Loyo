import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cls } from "@/components/ui";
import { exigerAdmin, lireJournal, lireUtilisateurs } from "@/lib/admin";
import { LIBELLES_ACTION, formaterMoment } from "@/lib/abonnement";
import { DetailsJournal } from "../ui";

export const metadata: Metadata = { title: "Journal" };

export default async function PageJournal({ searchParams }: PageProps<"/admin/journal">) {
  const { supabase } = await exigerAdmin();
  await connection();
  const sp = await searchParams;
  const action = typeof sp.action === "string" && sp.action in LIBELLES_ACTION ? sp.action : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const [lignes, utilisateurs] = await Promise.all([lireJournal(supabase, { action, limite: 500 }), lireUtilisateurs(supabase)]);
  const parId = new Map(utilisateurs.map((u) => [u.user_id, u]));
  const filtrees = q
    ? lignes.filter((j) => {
        const u = j.cible ? parId.get(j.cible) : undefined;
        const agence = String((j.details as Record<string, unknown> | null)?.agence ?? u?.nom_agence ?? "");
        const t = q.toLowerCase();
        return agence.toLowerCase().includes(t) || (u?.email ?? "").toLowerCase().includes(t);
      })
    : lignes;

  return (
    <>
      <h1 className="mb-5 text-[1.75rem] leading-tight sm:text-3xl">Journal</h1>

      <form method="get" className="mb-4 grid gap-3 rounded-lg border border-bordure bg-surface p-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
        <label className="block">
          <span className={cls.libelle}>Client</span>
          <input name="q" defaultValue={q} placeholder="Nom de l'agence ou e-mail" className={cls.champ} />
        </label>
        <label className="block">
          <span className={cls.libelle}>Action</span>
          <select name="action" defaultValue={action ?? ""} className={cls.champ}>
            <option value="">Toutes</option>
            {Object.entries(LIBELLES_ACTION).map(([cle, libelle]) => (
              <option key={cle} value={cle}>
                {libelle}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <button type="submit" className={`${cls.principal} min-h-12 flex-1`}>Filtrer</button>
          {q || action ? <Link href="/admin/journal" className={`${cls.secondaire} min-h-12`}>Effacer</Link> : null}
        </div>
      </form>

      {filtrees.length === 0 ? (
        <div className={`${cls.carte} px-5 py-10 text-center`}>
          <p className="font-bold">{lignes.length === 0 && !action ? "Le journal est vide" : "Aucune action ne correspond"}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-texte-doux">
            {lignes.length === 0 && !action
              ? "Chaque activation, prolongation, changement de plan ou suspension sera noté ici, avec la date et l'admin."
              : "Change le filtre ou efface-le."}
          </p>
        </div>
      ) : (
        <ol className={`${cls.carte} divide-y divide-bordure`}>
          {filtrees.map((j) => {
            const u = j.cible ? parId.get(j.cible) : undefined;
            const admin = j.admin_id ? parId.get(j.admin_id) : undefined;
            const agence = String((j.details as Record<string, unknown> | null)?.agence ?? u?.nom_agence ?? "Compte supprimé");
            return (
              <li key={j.id} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p>
                    <span className="font-semibold">{LIBELLES_ACTION[j.action] ?? j.action}</span>
                    {" · "}
                    {u ? (
                      <Link href={`/admin/utilisateurs/${u.user_id}`} className="hover:underline">{agence}</Link>
                    ) : (
                      agence
                    )}
                  </p>
                  <span className="chiffres text-xs text-texte-doux">{formaterMoment(j.created_at)}</span>
                </div>
                <DetailsJournal details={j.details} />
                <p className="mt-0.5 text-xs text-texte-doux">Par {admin?.email ?? "un admin supprimé"}</p>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
