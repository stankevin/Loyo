"use client";

import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { chargerExempleKaya } from "./actions";

export function BoutonExemple() {
  return (
    <Formulaire action={chargerExempleKaya} className="contents">
      <BoutonEnvoi variante="secondaire">Charger l&apos;exemple Kaya Immo</BoutonEnvoi>
    </Formulaire>
  );
}
