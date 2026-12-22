import { Champ, cls } from "@/components/ui";
import { site } from "@/config/site";
import type { Proprietaire } from "@/lib/types";

export function ChampsProprietaire({
  p,
}: {
  p?: Pick<Proprietaire, "nom_complet" | "telephone" | "email" | "pays">;
}) {
  return (
    <>
      <Champ libelle="Nom complet">
        <input name="nom_complet" required maxLength={120} defaultValue={p?.nom_complet} autoComplete="off" className={cls.champ} />
      </Champ>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ libelle="Pays de résidence" aide="Beaucoup de propriétaires vivent à l'étranger.">
          <input name="pays" required maxLength={60} defaultValue={p?.pays ?? site.pays} className={cls.champ} />
        </Champ>
        <Champ libelle="Téléphone WhatsApp (facultatif)" aide="Pour lui envoyer son rapport.">
          <input name="telephone" type="tel" inputMode="tel" defaultValue={p?.telephone ?? ""} placeholder="+33 6 12 34 56 78" className={cls.champ} />
        </Champ>
      </div>
      <Champ libelle="E-mail (facultatif)">
        <input name="email" type="email" inputMode="email" defaultValue={p?.email ?? ""} className={cls.champ} />
      </Champ>
    </>
  );
}
