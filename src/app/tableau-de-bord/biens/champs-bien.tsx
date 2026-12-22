import Link from "next/link";
import { Champ, cls } from "@/components/ui";
import { site } from "@/config/site";
import { LIBELLES_TYPE_BIEN, TYPES_BIEN, type Bien } from "@/lib/types";

/** Les champs d'un bien, partagés par l'ajout et la modification. */
export function ChampsBien({
  bien,
  proprietaires,
}: {
  bien?: Pick<Bien, "nom" | "type" | "quartier" | "ville" | "adresse" | "proprietaire_id">;
  proprietaires: { id: string; nom_complet: string }[];
}) {
  return (
    <>
      <Champ libelle="Nom du bien" aide="Comme tu l'appelles à l'agence. Exemple : Appartement A3.">
        <input name="nom" required maxLength={80} defaultValue={bien?.nom} className={cls.champ} />
      </Champ>
      <Champ libelle="Propriétaire">
        <select name="proprietaire_id" required defaultValue={bien?.proprietaire_id ?? ""} className={cls.champ}>
          <option value="" disabled>
            Choisis un propriétaire
          </option>
          {proprietaires.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom_complet}
            </option>
          ))}
        </select>
      </Champ>
      <p className="-mt-2 text-xs text-texte-doux">
        Il n&apos;est pas dans la liste ?{" "}
        <Link href="/tableau-de-bord/proprietaires/nouveau?retour=bien" className={cls.lien}>
          Ajoute-le d&apos;abord
        </Link>
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ libelle="Type">
          <select name="type" defaultValue={bien?.type ?? "appartement"} className={cls.champ}>
            {TYPES_BIEN.map((t) => (
              <option key={t} value={t}>
                {LIBELLES_TYPE_BIEN[t]}
              </option>
            ))}
          </select>
        </Champ>
        <Champ libelle="Quartier">
          <input name="quartier" required maxLength={60} defaultValue={bien?.quartier} placeholder="Gounghin" className={cls.champ} />
        </Champ>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ libelle="Ville">
          <input name="ville" required maxLength={60} defaultValue={bien?.ville ?? site.ville} className={cls.champ} />
        </Champ>
        <Champ libelle="Adresse (facultatif)">
          <input name="adresse" maxLength={200} defaultValue={bien?.adresse ?? ""} placeholder="Rue, immeuble, repère" className={cls.champ} />
        </Champ>
      </div>
    </>
  );
}
