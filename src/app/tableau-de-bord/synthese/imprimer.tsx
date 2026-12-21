"use client";

import { Printer } from "lucide-react";
import { cls } from "@/components/ui";

/** Imprime la synthèse (ou l'enregistre en PDF depuis la fenêtre d'impression). */
export function BoutonImprimer() {
  return (
    <button type="button" onClick={() => window.print()} className={`${cls.secondaire} px-3`}>
      <Printer aria-hidden="true" className="size-4" />
      Imprimer
    </button>
  );
}
