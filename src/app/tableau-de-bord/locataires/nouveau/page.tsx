import type { Metadata } from "next";
import Link from "next/link";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Garde } from "@/components/garde";
import { Champ, EnTete, cls } from "@/components/ui";
import { ajouterLocataire } from "../../actions";

export const metadata: Metadata = { title: "Ajouter un locataire" };

export default function PageNouveauLocataire() {
  return (
    <Garde>
      <EnTete titre="Ajouter un locataire" />
      <div className={`${cls.carte} max-w-xl p-5`}>
        <Formulaire action={ajouterLocataire}>
          <Champ libelle="Nom complet">
            <input name="nom_complet" required maxLength={120} autoComplete="off" className={cls.champ} />
          </Champ>
          <Champ libelle="Téléphone WhatsApp" aide="07 00 00 00 01 (Côte d'Ivoire) ou au format international : +33 6 12 34 56 78.">
            <input name="telephone" type="tel" inputMode="tel" required className={cls.champ} />
          </Champ>
          <div className="flex gap-2 pt-1">
            <BoutonEnvoi>Ajouter</BoutonEnvoi>
            <Link href="/tableau-de-bord/locataires" className={cls.secondaire}>
              Annuler
            </Link>
          </div>
        </Formulaire>
      </div>
    </Garde>
  );
}
