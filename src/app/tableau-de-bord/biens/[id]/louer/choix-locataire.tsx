"use client";

import { useState } from "react";
import { Champ, cls } from "@/components/ui";

/** Choisir un locataire existant, ou en créer un nouveau dans le même formulaire. */
export function ChoixLocataire({ locataires }: { locataires: { id: string; nom: string }[] }) {
  const [mode, setMode] = useState<"existant" | "nouveau">(locataires.length ? "existant" : "nouveau");
  return (
    <fieldset className="space-y-3">
      <legend className={cls.libelle}>Locataire</legend>
      <input type="hidden" name="mode_locataire" value={mode} />
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1" role="radiogroup" aria-label="Type de locataire">
        {(["existant", "nouveau"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            disabled={m === "existant" && !locataires.length}
            onClick={() => setMode(m)}
            className={`min-h-11 rounded-md text-sm font-medium disabled:opacity-50 ${
              mode === m ? "bg-surface text-texte" : "text-texte-doux"
            }`}
          >
            {m === "existant" ? "Déjà enregistré" : "Nouveau locataire"}
          </button>
        ))}
      </div>
      {mode === "existant" ? (
        <select name="locataire_id" required defaultValue="" className={cls.champ} aria-label="Choisis le locataire">
          <option value="" disabled>
            Choisis le locataire
          </option>
          {locataires.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nom}
            </option>
          ))}
        </select>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Champ libelle="Nom complet">
            <input name="nom_complet" required maxLength={120} autoComplete="off" className={cls.champ} />
          </Champ>
          <Champ libelle="Téléphone WhatsApp" aide="07 00 00 00 01 ou +33 6…">
            <input name="telephone" type="tel" inputMode="tel" required className={cls.champ} />
          </Champ>
        </div>
      )}
    </fieldset>
  );
}
