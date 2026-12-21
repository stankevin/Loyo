import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeStatut, EnTete, Squelette, Vide, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { lireProfil } from "@/lib/donnees";
import { moisCourant } from "@/lib/dates";
import { formaterMontant } from "@/lib/format";

export const metadata: Metadata = { title: "Biens" };

export default function PageBiens() {
  return (
    <Suspense fallback={<Squelette />}>
      <ListeBiens />
    </Suspense>
  );
}

async function ListeBiens() {
  const { supabase, utilisateur } = await exigerUtilisateur();
  const mois = moisCourant();
  const [profil, biens, proprios, baux, locs, echs] = await Promise.all([
    lireProfil(supabase, utilisateur.id),
    supabase.from("biens").select("id, nom, quartier, type, proprietaire_id").order("quartier").order("nom"),
    supabase.from("proprietaires").select("id, nom_complet"),
    supabase.from("baux").select("bien_id, locataire_id, loyer_mensuel").is("fin", null),
    supabase.from("locataires").select("id, nom_complet"),
    supabase.from("vue_echeances").select("bien_id, statut").eq("mois", mois),
  ]);

  const liste = biens.data ?? [];
  const nomProprio = new Map((proprios.data ?? []).map((p) => [p.id, p.nom_complet]));
  const nomLoc = new Map((locs.data ?? []).map((l) => [l.id, l.nom_complet]));
  const bailDe = new Map((baux.data ?? []).map((b) => [b.bien_id, b]));
  const statutDe = new Map((echs.data ?? []).map((e) => [e.bien_id, e.statut]));
  const plein = liste.length >= profil.limiteBiens;

  const ajouter = plein ? (
    <span className="text-sm text-texte-doux">Limite du plan atteinte</span>
  ) : (
    <Link href="/tableau-de-bord/biens/nouveau" className={cls.principal}>
      Ajouter un bien
    </Link>
  );

  return (
    <>
      <EnTete
        titre="Biens"
        sousTitre={`${liste.length} sur ${profil.limiteBiens} possibles avec ton plan`}
        actions={ajouter}
      />
      {liste.length === 0 ? (
        <Vide
          titre="Aucun bien pour l'instant"
          texte="Ajoute un logement ou un local, avec son propriétaire. Tu pourras ensuite le mettre en location."
          actions={
            <Link href="/tableau-de-bord/biens/nouveau" className={cls.principal}>
              Ajouter mon premier bien
            </Link>
          }
        />
      ) : (
        <>
          {/* Téléphone : cartes */}
          <ul className={`${cls.carte} divide-y divide-bordure md:hidden`}>
            {liste.map((b) => {
              const bail = bailDe.get(b.id);
              return (
                <li key={b.id}>
                  <Link href={`/tableau-de-bord/biens/${b.id}`} className="block px-4 py-3.5 hover:bg-surface-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium">{b.nom}</p>
                        <p className="truncate text-sm text-texte-doux">
                          {b.quartier} · {nomProprio.get(b.proprietaire_id)}
                        </p>
                        <p className="truncate text-sm text-texte-doux">
                          {bail ? nomLoc.get(bail.locataire_id) : "Libre"}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {bail ? <BadgeStatut statut={statutDe.get(b.id)} /> : <BadgeStatut statut="vacant" />}
                        {bail ? <span className="chiffres text-sm">{formaterMontant(bail.loyer_mensuel)}</span> : null}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Tablette et ordinateur : tableau dense */}
          <div className={`${cls.carte} hidden overflow-x-auto md:block`}>
            <table className="w-full text-sm">
              <thead className="border-b border-bordure text-left text-xs text-texte-doux">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Bien</th>
                  <th scope="col" className="px-4 py-3 font-medium">Quartier</th>
                  <th scope="col" className="px-4 py-3 font-medium">Propriétaire</th>
                  <th scope="col" className="px-4 py-3 font-medium">Locataire actuel</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Loyer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Ce mois-ci</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {liste.map((b) => {
                  const bail = bailDe.get(b.id);
                  return (
                    <tr key={b.id} className="hover:bg-surface-2">
                      <td className="px-4 py-3 font-medium">
                        <Link href={`/tableau-de-bord/biens/${b.id}`} className="hover:underline">
                          {b.nom}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-texte-doux">{b.quartier}</td>
                      <td className="px-4 py-3">{nomProprio.get(b.proprietaire_id)}</td>
                      <td className="px-4 py-3">{bail ? nomLoc.get(bail.locataire_id) : <span className="text-texte-doux">Libre</span>}</td>
                      <td className="chiffres px-4 py-3 text-right">{bail ? formaterMontant(bail.loyer_mensuel) : "—"}</td>
                      <td className="px-4 py-3">
                        {bail ? <BadgeStatut statut={statutDe.get(b.id)} /> : <BadgeStatut statut="vacant" />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
