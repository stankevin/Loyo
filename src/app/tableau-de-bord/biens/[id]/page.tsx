import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { BadgeStatut, Champ, EnTete, Squelette, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { aujourdhui } from "@/lib/dates";
import { formaterDate, formaterMois, formaterMontant } from "@/lib/format";
import { LIBELLES_TYPE_BIEN, type TypeBien } from "@/lib/types";
import { estUuid } from "@/lib/validation";
import { supprimerBien, terminerBail } from "../../actions";
import { BadgeAnnonce, etatAnnonce } from "../../annonces/badge";

export const metadata: Metadata = { title: "Fiche du bien" };

export default function PageBien({ params }: PageProps<"/tableau-de-bord/biens/[id]">) {
  return (
    <Suspense fallback={<Squelette />}>
      <FicheBien params={params} />
    </Suspense>
  );
}

async function FicheBien({ params }: { params: PageProps<"/tableau-de-bord/biens/[id]">["params"] }) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();

  const { data: bien } = await supabase
    .from("biens")
    .select("id, nom, type, quartier, ville, adresse, proprietaire_id")
    .eq("id", id)
    .maybeSingle();
  if (!bien) notFound();

  const [{ data: proprio }, { data: bail }, { data: historique }, { data: annonce }] = await Promise.all([
    supabase.from("proprietaires").select("id, nom_complet, pays, telephone").eq("id", bien.proprietaire_id).maybeSingle(),
    supabase.from("baux").select("id, locataire_id, loyer_mensuel, jour_echeance, debut").eq("bien_id", id).is("fin", null).maybeSingle(),
    supabase
      .from("vue_echeances")
      .select("id, mois, montant_du, total_paye, reste_du, statut, locataire_nom")
      .eq("bien_id", id)
      .order("mois", { ascending: false })
      .limit(24),
    supabase.from("annonces").select("id, publiee, loyer").eq("bien_id", id).maybeSingle(),
  ]);
  const { data: locataire } = bail
    ? await supabase.from("locataires").select("id, nom_complet, telephone").eq("id", bail.locataire_id).maybeSingle()
    : { data: null };

  const jour = aujourdhui();

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/tableau-de-bord/biens" className="text-texte-doux hover:text-texte">
          ← Biens
        </Link>
      </p>
      <EnTete
        titre={bien.nom}
        sousTitre={`${LIBELLES_TYPE_BIEN[bien.type as TypeBien] ?? bien.type}, ${bien.quartier}, ${bien.ville}${
          bien.adresse ? `, ${bien.adresse}` : ""
        }`}
        actions={
          <Link href={`/tableau-de-bord/biens/${bien.id}/modifier`} className={cls.secondaire}>
            Modifier
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={`${cls.carte} p-5`}>
          <h2 className="text-sm font-medium text-texte-doux">Propriétaire</h2>
          {proprio ? (
            <>
              <p className="mt-1 font-medium">{proprio.nom_complet}</p>
              <p className="text-sm text-texte-doux">Réside : {proprio.pays}</p>
              <Link href="/tableau-de-bord/proprietaires" className={`${cls.lien} mt-2 inline-block text-sm`}>
                Voir son lien de rapport
              </Link>
            </>
          ) : null}
        </section>

        <section className={`${cls.carte} p-5`}>
          <h2 className="text-sm font-medium text-texte-doux">Bail en cours</h2>
          {bail && locataire ? (
            <>
              <p className="mt-1 font-medium">{locataire.nom_complet}</p>
              <dl className="mt-2 grid grid-cols-2 gap-y-1 text-sm">
                <dt className="text-texte-doux">Loyer</dt>
                <dd className="chiffres text-right font-medium">{formaterMontant(bail.loyer_mensuel)}</dd>
                <dt className="text-texte-doux">Échéance</dt>
                <dd className="text-right">le {bail.jour_echeance} du mois</dd>
                <dt className="text-texte-doux">Depuis le</dt>
                <dd className="text-right">{formaterDate(bail.debut)}</dd>
              </dl>
              <details className="mt-4">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-danger">
                  Terminer le bail
                </summary>
                <Formulaire action={terminerBail} className="mt-2 space-y-3">
                  <input type="hidden" name="bail_id" value={bail.id} />
                  <Champ libelle="Date de fin" aide="Le locataire quitte le bien. Les loyers passés restent dans l'historique.">
                    <input name="fin" type="date" required defaultValue={jour} min={bail.debut} className={cls.champ} />
                  </Champ>
                  <BoutonEnvoi variante="danger" confirmation="Terminer ce bail ? Le bien redeviendra libre.">
                    Confirmer la fin du bail
                  </BoutonEnvoi>
                </Formulaire>
              </details>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-texte-doux">Ce bien est libre.</p>
              <Link href={`/tableau-de-bord/biens/${bien.id}/louer`} className={`${cls.principal} mt-4`}>
                Mettre en location
              </Link>
            </>
          )}
        </section>
      </div>

      <section className={`${cls.carte} mt-4 flex flex-wrap items-center justify-between gap-3 p-5`}>
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 text-sm font-medium text-texte-doux">
            Annonce
            {annonce ? <BadgeAnnonce etat={etatAnnonce(annonce, Boolean(bail))} /> : null}
          </h2>
          <p className="mt-1 text-sm">
            {annonce
              ? `Loyer demandé : ${formaterMontant(annonce.loyer)}.`
              : bail
                ? "Prépare l'annonce si le locataire part bientôt : elle restera cachée jusqu'à la fin du bail."
                : "Ce bien est libre : publie-le avec photos et loyer sur ta page d'annonces."}
          </p>
        </div>
        <Link
          href={`/tableau-de-bord/biens/${bien.id}/annonce`}
          className={annonce || bail ? cls.secondaire : cls.principal}
        >
          {annonce ? "Gérer l'annonce" : "Créer l'annonce"}
        </Link>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-base font-semibold">Historique des loyers</h2>
        {historique?.length ? (
          <ul className={`${cls.carte} divide-y divide-bordure`}>
            {historique.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium first-letter:uppercase">{formaterMois(e.mois ?? jour)}</p>
                  <p className="truncate text-texte-doux">{e.locataire_nom}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="chiffres text-right">
                    {formaterMontant(e.total_paye)}
                    <span className="text-texte-doux"> / {formaterMontant(e.montant_du)}</span>
                  </span>
                  <BadgeStatut statut={e.statut} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={`${cls.carte} px-5 py-6 text-sm text-texte-doux`}>Aucun loyer enregistré pour ce bien.</p>
        )}
      </section>

      <section className="mt-8 border-t border-bordure pt-6">
        <Formulaire action={supprimerBien} className="space-y-3">
          <input type="hidden" name="id" value={bien.id} />
          <BoutonEnvoi
            variante="danger"
            confirmation={`Supprimer « ${bien.nom} » et tout son historique de loyers ? C'est définitif.`}
          >
            Supprimer ce bien
          </BoutonEnvoi>
        </Formulaire>
      </section>
    </>
  );
}
