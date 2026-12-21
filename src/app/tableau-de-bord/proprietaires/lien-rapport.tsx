"use client";

import { BoutonCopier, BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { cls } from "@/components/ui";
import { regenererLien } from "../actions";

/** Copier, envoyer par WhatsApp, régénérer le lien secret du rapport. */
export function LienRapport({
  proprietaireId,
  lien,
  lienWhatsApp,
}: {
  proprietaireId: string;
  lien: string;
  lienWhatsApp: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <BoutonCopier texte={lien} libelle="Copier le lien du rapport" />
        <a href={lienWhatsApp} target="_blank" rel="noopener noreferrer" className={cls.secondaire}>
          Envoyer par WhatsApp
        </a>
        <a href={lien} target="_blank" rel="noopener noreferrer" className={`${cls.lien} inline-flex min-h-11 items-center px-1 text-sm`}>
          Voir le rapport
        </a>
      </div>
      <Formulaire action={regenererLien} className="space-y-2">
        <input type="hidden" name="id" value={proprietaireId} />
        <BoutonEnvoi
          variante="secondaire"
          className="text-texte-doux"
          confirmation="Créer un nouveau lien ? L'ancien lien ne fonctionnera plus."
        >
          Régénérer le lien
        </BoutonEnvoi>
      </Formulaire>
    </div>
  );
}
