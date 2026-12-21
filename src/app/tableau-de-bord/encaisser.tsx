"use client";

import { MessageCircle, Wallet, X } from "lucide-react";
import { useCallback, useId, useState } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, cls } from "@/components/ui";
import { LIBELLES_MOYEN, MOYENS_PAIEMENT } from "@/lib/types";
import { encaisser } from "./actions";

/** Les deux boutons d'une ligne non payée : « Encaisser » (formulaire) et « Relancer » (WhatsApp). */
export function ActionsLigne({
  echeanceId,
  reste,
  aujourdhui,
  lienRelance,
}: {
  echeanceId: string;
  reste: number;
  aujourdhui: string;
  lienRelance: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const fermer = useCallback(() => setOuvert(false), []);
  const idPanneau = useId();

  return (
    <div className="w-full">
      <div className="flex gap-2">
        <button
          type="button"
          className={`${cls.principal} flex-1 sm:flex-none`}
          aria-expanded={ouvert}
          aria-controls={idPanneau}
          onClick={() => setOuvert((v) => !v)}
        >
          {ouvert ? <X aria-hidden="true" className="size-4" /> : <Wallet aria-hidden="true" className="size-4" />}
          {ouvert ? "Fermer" : "Encaisser"}
        </button>
        <a
          href={lienRelance}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent-doux px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-sur-accent sm:flex-none"
        >
          <MessageCircle aria-hidden="true" className="size-4" />
          Relancer
          <span className="sr-only"> sur WhatsApp (nouvelle fenêtre)</span>
        </a>
      </div>
      {ouvert ? (
        <div id={idPanneau} className="mt-3 rounded-2xl border border-bordure bg-surface-2 p-4">
          <Formulaire action={encaisser} surSucces={fermer} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="echeance_id" value={echeanceId} />
            <Champ libelle="Montant (FCFA)">
              <input
                name="montant"
                inputMode="numeric"
                defaultValue={reste}
                required
                className={`${cls.champ} chiffres`}
                aria-describedby={`${idPanneau}-aide`}
              />
            </Champ>
            <Champ libelle="Payé le">
              <input name="paye_le" type="date" defaultValue={aujourdhui} max={aujourdhui} required className={cls.champ} />
            </Champ>
            <Champ libelle="Moyen">
              <select name="moyen" defaultValue="mobile_money" className={cls.champ}>
                {MOYENS_PAIEMENT.map((m) => (
                  <option key={m} value={m}>
                    {LIBELLES_MOYEN[m]}
                  </option>
                ))}
              </select>
            </Champ>
            <BoutonEnvoi>Valider</BoutonEnvoi>
            <p id={`${idPanneau}-aide`} className="text-xs text-texte-doux sm:col-span-4">
              Un paiement partiel est possible : saisis le montant reçu.
            </p>
          </Formulaire>
        </div>
      ) : null}
    </div>
  );
}
