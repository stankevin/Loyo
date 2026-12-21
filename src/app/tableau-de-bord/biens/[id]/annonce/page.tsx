import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, EnTete, Squelette, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { EQUIPEMENTS, LIBELLES_EQUIPEMENT, PHOTOS_MAX, urlPhoto } from "@/lib/annonces";
import { LIBELLES_TYPE_BIEN, type TypeBien } from "@/lib/types";
import { estUuid } from "@/lib/validation";
import {
  changerPublication,
  enregistrerAnnonce,
  photoEnPremier,
  supprimerAnnonce,
  supprimerPhoto,
} from "../../../annonces/actions";
import { EnvoiPhotos } from "./envoi-photos";
import { BadgeAnnonce, etatAnnonce } from "../../../annonces/badge";

export const metadata: Metadata = { title: "Annonce du bien" };

export default function PageAnnonce({ params }: PageProps<"/tableau-de-bord/biens/[id]/annonce">) {
  return (
    <Suspense fallback={<Squelette lignes={5} />}>
      <Annonce params={params} />
    </Suspense>
  );
}

async function Annonce({ params }: { params: PageProps<"/tableau-de-bord/biens/[id]/annonce">["params"] }) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase, utilisateur } = await exigerUtilisateur();

  const [{ data: bien }, { data: annonce }, { data: bail }, { data: profil }] = await Promise.all([
    supabase.from("biens").select("id, nom, type, quartier").eq("id", id).maybeSingle(),
    supabase
      .from("annonces")
      .select("id, publiee, loyer, caution_mois, avance_mois, chambres, douches, equipements, disponible_le, description")
      .eq("bien_id", id)
      .maybeSingle(),
    supabase.from("baux").select("id, loyer_mensuel").eq("bien_id", id).is("fin", null).maybeSingle(),
    supabase.from("profils").select("telephone, page_annonces").eq("user_id", utilisateur.id).maybeSingle(),
  ]);
  if (!bien) notFound();

  const { data: photos } = annonce
    ? await supabase.from("annonce_photos").select("id, chemin").eq("annonce_id", annonce.id).order("ordre").order("cree_le")
    : { data: [] };

  const loue = Boolean(bail);
  const etat = etatAnnonce(annonce, loue);
  const typeLibelle = LIBELLES_TYPE_BIEN[bien.type as TypeBien] ?? bien.type;

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href={`/tableau-de-bord/biens/${bien.id}`} className="inline-flex min-h-11 items-center text-texte-doux hover:text-texte">
          ← {bien.nom}
        </Link>
      </p>
      <EnTete
        titre={annonce ? "L'annonce" : "Créer l'annonce"}
        sousTitre={`${typeLibelle}, ${bien.quartier}. Sur la page publique, le nom « ${bien.nom} » n'apparaît pas.`}
        actions={annonce ? <BadgeAnnonce etat={etat} /> : null}
      />

      {loue ? (
        <p className="mb-5 max-w-2xl rounded-lg border border-alerte/40 bg-alerte-doux px-4 py-3 text-sm text-alerte">
          Ce bien a un bail en cours : l&apos;annonce reste cachée tant que le bail n&apos;est pas terminé. Tu peux la
          préparer dès maintenant si le locataire part bientôt.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <section aria-labelledby="titre-description" className={`${cls.carte} p-5`}>
          <h2 id="titre-description" className="text-lg font-bold">
            Description
          </h2>
          <Formulaire action={enregistrerAnnonce} className="mt-4 space-y-5">
            <input type="hidden" name="bien_id" value={bien.id} />
            <div className="grid gap-4 sm:grid-cols-3">
              <Champ libelle="Loyer demandé (FCFA)" aide="Par mois.">
                <input
                  name="loyer"
                  inputMode="numeric"
                  required
                  defaultValue={annonce?.loyer ?? bail?.loyer_mensuel ?? ""}
                  placeholder="150 000"
                  className={`${cls.champ} chiffres`}
                />
              </Champ>
              <Champ libelle="Caution (mois)">
                <input name="caution_mois" type="number" min={0} max={12} required defaultValue={annonce?.caution_mois ?? 2} className={`${cls.champ} chiffres`} />
              </Champ>
              <Champ libelle="Avance (mois)">
                <input name="avance_mois" type="number" min={0} max={12} required defaultValue={annonce?.avance_mois ?? 1} className={`${cls.champ} chiffres`} />
              </Champ>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Champ libelle="Chambres" aide="0 pour un studio.">
                <input name="chambres" type="number" min={0} max={20} required defaultValue={annonce?.chambres ?? 1} className={`${cls.champ} chiffres`} />
              </Champ>
              <Champ libelle="Douches">
                <input name="douches" type="number" min={0} max={20} required defaultValue={annonce?.douches ?? 1} className={`${cls.champ} chiffres`} />
              </Champ>
              <Champ libelle="Libre à partir du" aide="Vide : libre maintenant.">
                <input name="disponible_le" type="date" defaultValue={annonce?.disponible_le ?? ""} className={cls.champ} />
              </Champ>
            </div>
            <fieldset>
              <legend className={cls.libelle}>Équipements</legend>
              <div className="mt-1 grid gap-x-4 sm:grid-cols-2">
                {EQUIPEMENTS.map((e) => (
                  <label key={e} className="flex min-h-11 items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      name="equipements"
                      value={e}
                      defaultChecked={annonce?.equipements.includes(e) ?? false}
                      className="size-5 accent-accent"
                    />
                    {LIBELLES_EQUIPEMENT[e]}
                  </label>
                ))}
              </div>
            </fieldset>
            <Champ libelle="Description" aide="Facultatif, 1 000 caractères au plus. Pas d'adresse exacte : tu la donnes à la visite.">
              <textarea
                name="description"
                rows={4}
                maxLength={1000}
                defaultValue={annonce?.description ?? ""}
                placeholder="Au 2e étage, lumineux, à 5 minutes du carrefour. Visites du lundi au samedi."
                className={`${cls.champ} py-3`}
              />
            </Champ>
            <BoutonEnvoi>{annonce ? "Enregistrer les changements" : "Créer l'annonce"}</BoutonEnvoi>
          </Formulaire>
        </section>

        <div className="space-y-6">
          {annonce ? (
            <>
              <section aria-labelledby="titre-publication" className={`${cls.carte} p-5`}>
                <h2 id="titre-publication" className="text-lg font-bold">
                  Publication
                </h2>
                {annonce.publiee ? (
                  <p className="mt-1 text-sm text-texte-doux">
                    {loue
                      ? "Publiée, mais cachée tant que le bail est en cours."
                      : "Visible sur ta page publique. Les intéressés t'écrivent sur WhatsApp."}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-texte-doux">
                    Pas encore visible. Ajoute au moins une photo avant de publier : les annonces sans photo sont peu lues.
                  </p>
                )}
                {!profil?.telephone ? (
                  <p className="mt-3 text-sm">
                    Pour publier, ajoute d&apos;abord le{" "}
                    <Link href="/tableau-de-bord/annonces" className={cls.lien}>
                      numéro WhatsApp de l&apos;agence
                    </Link>
                    .
                  </p>
                ) : null}
                <Formulaire action={changerPublication} className="mt-4 space-y-3">
                  <input type="hidden" name="annonce_id" value={annonce.id} />
                  <input type="hidden" name="publier" value={annonce.publiee ? "0" : "1"} />
                  <BoutonEnvoi variante={annonce.publiee ? "secondaire" : "principal"} className="w-full">
                    {annonce.publiee ? "Retirer de la page publique" : "Publier l'annonce"}
                  </BoutonEnvoi>
                </Formulaire>
                {annonce.publiee && profil?.page_annonces ? (
                  <Link
                    href={`/annonces/${profil.page_annonces}#logement-${annonce.id}`}
                    target="_blank"
                    className={`${cls.lien} mt-3 inline-flex min-h-11 items-center text-sm`}
                  >
                    Voir sur la page publique
                  </Link>
                ) : null}
              </section>

              <section aria-labelledby="titre-photos" className={`${cls.carte} p-5`}>
                <h2 id="titre-photos" className="text-lg font-bold">
                  Photos
                </h2>
                <p className="mt-1 text-sm text-texte-doux">La première photo est celle qu&apos;on voit en premier.</p>
                {photos?.length ? (
                  <ul className="mt-4 grid grid-cols-2 gap-3">
                    {photos.map((p, i) => (
                      <li key={p.id} className="overflow-hidden rounded-lg border border-bordure">
                        <Image
                          src={urlPhoto(p.chemin)}
                          alt={`Photo ${i + 1}`}
                          width={320}
                          height={240}
                          sizes="(min-width: 1024px) 10rem, 45vw"
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <div className="flex flex-col">
                          {i > 0 ? (
                            <Formulaire action={photoEnPremier} className="contents">
                              <input type="hidden" name="photo_id" value={p.id} />
                              <button type="submit" className="min-h-11 border-t border-bordure px-2 text-xs font-semibold text-texte hover:bg-surface-2">
                                Mettre en premier
                              </button>
                            </Formulaire>
                          ) : (
                            <p className="flex min-h-11 items-center justify-center border-t border-bordure px-2 text-xs font-semibold text-accent">
                              Photo principale
                            </p>
                          )}
                          <Formulaire action={supprimerPhoto} className="contents">
                            <input type="hidden" name="photo_id" value={p.id} />
                            <button type="submit" className="min-h-11 border-t border-bordure px-2 text-xs font-semibold text-danger hover:bg-danger-doux">
                              Retirer
                            </button>
                          </Formulaire>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-4">
                  <EnvoiPhotos
                    userId={utilisateur.id}
                    annonceId={annonce.id}
                    restantes={PHOTOS_MAX - (photos?.length ?? 0)}
                  />
                </div>
              </section>

              <Formulaire action={supprimerAnnonce} className="space-y-3">
                <input type="hidden" name="annonce_id" value={annonce.id} />
                <BoutonEnvoi variante="danger" confirmation="Supprimer cette annonce et ses photos ? Le bien, lui, reste.">
                  Supprimer l&apos;annonce
                </BoutonEnvoi>
              </Formulaire>
            </>
          ) : (
            <p className={`${cls.carte} p-5 text-sm text-texte-doux`}>
              Crée l&apos;annonce d&apos;abord. Tu pourras ensuite ajouter les photos et la publier.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
