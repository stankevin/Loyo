import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EnTete, Initiales, Squelette, Vide, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { lireProfil } from "@/lib/donnees";
import { formaterTelephone } from "@/lib/format";
import { origineDuSite } from "@/lib/origine";
import { lienWhatsApp, messageRapport } from "@/lib/whatsapp";
import { LienRapport } from "./lien-rapport";

export const metadata: Metadata = { title: "Propriétaires" };

export default function PageProprietaires() {
  return (
    <Suspense fallback={<Squelette />}>
      <ListeProprietaires />
    </Suspense>
  );
}

async function ListeProprietaires() {
  const { supabase, utilisateur } = await exigerUtilisateur();
  const [profil, origine, { data: proprios }, { data: biens }] = await Promise.all([
    lireProfil(supabase, utilisateur.id),
    origineDuSite(),
    supabase.from("proprietaires").select("id, nom_complet, telephone, email, pays, jeton_rapport").order("nom_complet"),
    supabase.from("biens").select("proprietaire_id"),
  ]);
  const nbBiens = new Map<string, number>();
  for (const b of biens ?? []) nbBiens.set(b.proprietaire_id, (nbBiens.get(b.proprietaire_id) ?? 0) + 1);
  const liste = proprios ?? [];

  return (
    <>
      <EnTete
        titre="Propriétaires"
        sousTitre="Chaque propriétaire a un lien secret : il voit ses biens et ses loyers du mois, sans compte."
        actions={
          <Link href="/tableau-de-bord/proprietaires/nouveau" className={cls.principal}>
            Ajouter un propriétaire
          </Link>
        }
      />
      {liste.length === 0 ? (
        <Vide
          titre="Aucun propriétaire"
          texte="Ajoute les propriétaires dont tu gères les biens. Tu pourras leur envoyer leur rapport par WhatsApp."
          actions={
            <Link href="/tableau-de-bord/proprietaires/nouveau" className={cls.principal}>
              Ajouter un propriétaire
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {liste.map((p) => {
            const lien = `${origine}/rapport/${p.jeton_rapport}`;
            const n = nbBiens.get(p.id) ?? 0;
            return (
              <li key={p.id} className={`${cls.carte} p-4 sm:p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Initiales nom={p.nom_complet} teinte="bg-alerte-doux text-alerte" />
                    <div className="min-w-0">
                    <p className="font-semibold">{p.nom_complet}</p>
                    <p className="text-sm text-texte-doux">
                      {p.pays} · {n} bien{n > 1 ? "s" : ""}
                      {p.telephone ? <> · <span className="chiffres">{formaterTelephone(p.telephone)}</span></> : null}
                    </p>
                    </div>
                  </div>
                  <Link href={`/tableau-de-bord/proprietaires/${p.id}/modifier`} className={cls.secondaire}>
                    Modifier
                  </Link>
                </div>
                <div className="mt-4 border-t border-bordure pt-4">
                  <LienRapport
                    proprietaireId={p.id}
                    lien={lien}
                    lienWhatsApp={lienWhatsApp(
                      p.telephone,
                      messageRapport({ proprietaire: p.nom_complet, lien, agence: profil.nomAgence }),
                    )}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
