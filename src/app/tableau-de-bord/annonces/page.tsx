import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BoutonCopier, BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, EnTete, Squelette, Vide, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { formaterMontant, formaterTelephone } from "@/lib/format";
import { origineDuSite } from "@/lib/origine";
import { lienWhatsApp } from "@/lib/whatsapp";
import { enregistrerTelephoneAgence } from "./actions";
import { BadgeAnnonce, etatAnnonce } from "./badge";

export const metadata: Metadata = { title: "Annonces" };

export default function PageAnnonces() {
  return (
    <Suspense fallback={<Squelette lignes={4} />}>
      <Annonces />
    </Suspense>
  );
}

async function Annonces() {
  const { supabase, utilisateur } = await exigerUtilisateur();
  const [{ data: profil }, { data: biens }, { data: annonces }, { data: baux }, origine] = await Promise.all([
    supabase.from("profils").select("nom_agence, telephone, page_annonces").eq("user_id", utilisateur.id).maybeSingle(),
    supabase.from("biens").select("id, nom, quartier").order("quartier").order("nom"),
    supabase.from("annonces").select("id, bien_id, publiee, loyer"),
    supabase.from("baux").select("bien_id").is("fin", null),
    origineDuSite(),
  ]);

  const loues = new Set((baux ?? []).map((b) => b.bien_id));
  const annonceDuBien = new Map((annonces ?? []).map((a) => [a.bien_id, a]));
  const avecAnnonce = (biens ?? []).filter((b) => annonceDuBien.has(b.id));
  const libresSansAnnonce = (biens ?? []).filter((b) => !annonceDuBien.has(b.id) && !loues.has(b.id));
  const enLigne = avecAnnonce.filter((b) => etatAnnonce(annonceDuBien.get(b.id), loues.has(b.id)) === "publiee").length;
  const lienPage = profil?.page_annonces ? `${origine}/annonces/${profil.page_annonces}` : null;

  return (
    <>
      <EnTete
        titre="Annonces"
        sousTitre="Tes logements disponibles, sur une page publique que tu partages sur WhatsApp ou Facebook."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="titre-page" className={`${cls.carte} p-5`}>
          <h2 id="titre-page" className="text-lg font-bold">
            Ta page publique
          </h2>
          {lienPage ? (
            <>
              <p className="mt-1 text-sm text-texte-doux">
                {enLigne === 0
                  ? "Aucune annonce en ligne pour l'instant."
                  : `${enLigne} logement${enLigne > 1 ? "s" : ""} en ligne.`}{" "}
                Les annonces d&apos;un bien loué sont cachées d&apos;office.
              </p>
              <p className="mt-3 break-all rounded bg-surface-2 px-3 py-2 text-sm font-semibold">{lienPage}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <BoutonCopier texte={lienPage} libelle="Copier le lien" />
                <a
                  href={lienWhatsApp(null, `Nos logements disponibles, avec photos et loyers : ${lienPage}\n${profil?.nom_agence ?? ""}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cls.secondaire}
                >
                  Partager sur WhatsApp
                </a>
                <Link href={`/annonces/${profil?.page_annonces}`} target="_blank" className={`${cls.lien} inline-flex min-h-11 items-center text-sm`}>
                  Ouvrir la page
                </Link>
              </div>
            </>
          ) : (
            <p className="mt-1 text-sm text-texte-doux">
              Elle est créée à ta première publication. Son adresse reprend le nom de ton agence.
            </p>
          )}
        </section>

        <section aria-labelledby="titre-numero" className={`${cls.carte} p-5`}>
          <h2 id="titre-numero" className="text-lg font-bold">
            Numéro WhatsApp de l&apos;agence
          </h2>
          <p className="mt-1 text-sm text-texte-doux">Affiché sur ta page publique : c&apos;est là que les intéressés t&apos;écrivent.</p>
          <Formulaire action={enregistrerTelephoneAgence} className="mt-3 space-y-3">
            <Champ libelle="Numéro" aide="Exemple : 07 00 00 00 01 ou +225 07 00 00 00 01.">
              <input
                name="telephone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                defaultValue={profil?.telephone ? formaterTelephone(profil.telephone) : ""}
                className={cls.champ}
              />
            </Champ>
            <BoutonEnvoi variante="secondaire">Enregistrer le numéro</BoutonEnvoi>
          </Formulaire>
        </section>
      </div>

      <section aria-labelledby="titre-liste" className="mt-8">
        <h2 id="titre-liste" className="mb-3 text-lg font-bold">
          Tes annonces
        </h2>
        {avecAnnonce.length ? (
          <ul className={`${cls.carte} divide-y divide-bordure`}>
            {avecAnnonce.map((b) => {
              const a = annonceDuBien.get(b.id)!;
              return (
                <li key={b.id}>
                  <Link
                    href={`/tableau-de-bord/biens/${b.id}/annonce`}
                    className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 hover:bg-surface-2"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{b.nom}</span>
                      <span className="block text-sm text-texte-doux">{b.quartier}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="chiffres text-sm font-semibold">{formaterMontant(a.loyer)}</span>
                      <BadgeAnnonce etat={etatAnnonce(a, loues.has(b.id))} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <Vide
            titre="Aucune annonce"
            texte="Choisis un logement libre ci-dessous : loyer, caution, photos, puis publie."
          />
        )}
      </section>

      {libresSansAnnonce.length ? (
        <section aria-labelledby="titre-libres" className="mt-8">
          <h2 id="titre-libres" className="text-lg font-bold">
            Logements libres sans annonce
          </h2>
          <p className="mb-3 mt-1 text-sm text-texte-doux">Ils n&apos;ont pas de bail en cours.</p>
          <ul className={`${cls.carte} divide-y divide-bordure`}>
            {libresSansAnnonce.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{b.nom}</span>
                  <span className="block text-sm text-texte-doux">{b.quartier}</span>
                </span>
                <Link href={`/tableau-de-bord/biens/${b.id}/annonce`} className={`${cls.secondaire} shrink-0`}>
                  Créer l&apos;annonce
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!biens?.length ? (
        <p className="mt-4 text-sm text-texte-doux">
          Ajoute d&apos;abord tes biens dans{" "}
          <Link href="/tableau-de-bord/biens" className={cls.lien}>
            Biens
          </Link>
          .
        </p>
      ) : null}
    </>
  );
}
