import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EnTete, Squelette, Vide, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { formaterTelephone } from "@/lib/format";

export const metadata: Metadata = { title: "Locataires" };

export default function PageLocataires() {
  return (
    <Suspense fallback={<Squelette />}>
      <ListeLocataires />
    </Suspense>
  );
}

async function ListeLocataires() {
  const { supabase } = await exigerUtilisateur();
  const [{ data: locs }, { data: baux }, { data: biens }] = await Promise.all([
    supabase.from("locataires").select("id, nom_complet, telephone").order("nom_complet"),
    supabase.from("baux").select("locataire_id, bien_id").is("fin", null),
    supabase.from("biens").select("id, nom"),
  ]);
  const nomBien = new Map((biens ?? []).map((b) => [b.id, b.nom]));
  const bienDe = new Map((baux ?? []).map((b) => [b.locataire_id, b.bien_id]));
  const liste = locs ?? [];

  return (
    <>
      <EnTete
        titre="Locataires"
        sousTitre={`${liste.length} locataire${liste.length > 1 ? "s" : ""}`}
        actions={
          <Link href="/tableau-de-bord/locataires/nouveau" className={cls.principal}>
            Ajouter un locataire
          </Link>
        }
      />
      {liste.length === 0 ? (
        <Vide
          titre="Aucun locataire"
          texte="Ajoute tes locataires avec leur numéro WhatsApp : tu pourras les relancer en un clic."
          actions={
            <Link href="/tableau-de-bord/locataires/nouveau" className={cls.principal}>
              Ajouter un locataire
            </Link>
          }
        />
      ) : (
        <ul className={`${cls.carte} divide-y divide-bordure`}>
          {liste.map((l) => {
            const bienId = bienDe.get(l.id);
            return (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-medium">{l.nom_complet}</p>
                  <p className="text-sm text-texte-doux">
                    <span className="chiffres">{formaterTelephone(l.telephone)}</span>
                    {" · "}
                    {bienId ? (
                      <Link href={`/tableau-de-bord/biens/${bienId}`} className="hover:underline">
                        {nomBien.get(bienId)}
                      </Link>
                    ) : (
                      "sans bail en cours"
                    )}
                  </p>
                </div>
                <Link href={`/tableau-de-bord/locataires/${l.id}/modifier`} className={cls.secondaire}>
                  Modifier
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
