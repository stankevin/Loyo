"use client";

import { useRef, useState, type ReactNode } from "react";
import { BadgeCheck, CalendarPlus, Repeat, Ban, X } from "lucide-react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, cls } from "@/components/ui";
import type { Etat } from "@/lib/validation";
import { activer, changerPlan, prolonger, suspendre } from "./actions";

const ICONE = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const;

type Action = (etat: Etat, donnees: FormData) => Promise<Etat>;

/** Un bouton qui ouvre une fenêtre de confirmation : ce qui va se passer, les champs, puis Confirmer. */
function Confirmation({
  declencheur,
  titre,
  explication,
  action,
  cible,
  confirmer,
  variante = "principal",
  compact,
  children,
}: {
  declencheur: ReactNode;
  titre: string;
  explication: ReactNode;
  action: Action;
  cible: string;
  confirmer: string;
  variante?: "principal" | "secondaire" | "danger";
  compact?: boolean;
  children?: ReactNode;
}) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const [cle, setCle] = useState(0);
  const fermer = () => fenetre.current?.close();
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setCle((c) => c + 1); // formulaire neuf à chaque ouverture
          fenetre.current?.showModal();
        }}
        className={`${variante === "principal" ? cls.principal : variante === "danger" ? cls.danger : cls.secondaire} ${compact ? "px-3" : ""}`}
      >
        {declencheur}
      </button>
      <dialog
        ref={fenetre}
        aria-labelledby={`titre-${titre}-${cible}`}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-lg border border-bordure bg-surface p-0 text-texte backdrop:bg-profond/60"
      >
        <div className="flex items-start justify-between gap-3 border-b border-bordure px-5 py-4">
          <h2 id={`titre-${titre}-${cible}`} className="text-lg font-bold">
            {titre}
          </h2>
          <button type="button" onClick={fermer} aria-label="Fermer" className="-m-2 grid size-11 place-items-center rounded text-texte-doux hover:bg-surface-2">
            <X {...ICONE} />
          </button>
        </div>
        <Formulaire key={cle} action={action} className="space-y-4 px-5 py-4">
          <div className="text-sm text-texte-doux">{explication}</div>
          <input type="hidden" name="cible" value={cible} />
          {children}
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button type="button" onClick={fermer} className={cls.secondaire}>
              Annuler
            </button>
            <BoutonEnvoi variante={variante}>{confirmer}</BoutonEnvoi>
          </div>
        </Formulaire>
      </dialog>
    </>
  );
}

export function ActionsAbonnement({
  cible,
  agence,
  plan,
  fin,
  compact = false,
}: {
  cible: string;
  agence: string;
  plan: string;
  fin: string | null;
  compact?: boolean;
}) {
  const finTexte = fin ? `actuellement jusqu'au ${new Date(`${fin}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}` : "aucune date de fin";
  return (
    <div className="flex flex-wrap gap-2">
      <Confirmation
        cible={cible}
        compact={compact}
        titre="Activer 30 jours"
        confirmer="Activer et enregistrer le paiement"
        action={activer}
        declencheur={
          <>
            <BadgeCheck {...ICONE} />
            Activer 30 jours
          </>
        }
        explication={
          <>
            <strong className="text-texte">{agence}</strong> passe au plan Agence, statut Actif, pour 30 jours de plus ({finTexte}).
            Un paiement « manuel » est enregistré avec la référence saisie, et l&apos;action est notée dans le journal.
          </>
        }
      >
        <Champ libelle="Référence du paiement" aide="Obligatoire. L'identifiant de la transaction Mobile Money, du virement… Une référence ne sert qu'une fois.">
          <input name="reference" required minLength={3} maxLength={80} autoComplete="off" className={cls.champ} />
        </Champ>
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <Champ libelle="Montant reçu">
            <input name="montant" inputMode="decimal" defaultValue="49" className={`${cls.champ} chiffres`} />
          </Champ>
          <Champ libelle="Devise">
            <select name="devise" defaultValue="USD" className={cls.champ}>
              <option value="USD">$ (USD)</option>
              <option value="XOF">FCFA</option>
            </select>
          </Champ>
        </div>
      </Confirmation>

      <Confirmation
        cible={cible}
        compact={compact}
        variante="secondaire"
        titre="Prolonger de 30 jours"
        confirmer="Prolonger"
        action={prolonger}
        declencheur={
          <>
            <CalendarPlus {...ICONE} />
            Prolonger
          </>
        }
        explication={
          <>
            Ajoute 30 jours à l&apos;abonnement de <strong className="text-texte">{agence}</strong> ({finTexte}), sans enregistrer de
            paiement. Un essai reste un essai. L&apos;action est notée dans le journal.
          </>
        }
      >
        <Champ libelle="Motif (facultatif)" aide="Par exemple : paiement promis pour lundi.">
          <input name="motif" maxLength={200} className={cls.champ} />
        </Champ>
      </Confirmation>

      <Confirmation
        cible={cible}
        compact={compact}
        variante="secondaire"
        titre="Changer de plan"
        confirmer="Changer le plan"
        action={changerPlan}
        declencheur={
          <>
            <Repeat {...ICONE} />
            Changer de plan
          </>
        }
        explication={
          <>
            Change le plan de <strong className="text-texte">{agence}</strong> sans toucher aux dates. Avec Découverte, l&apos;agence est
            limitée à 5 biens (ses données restent). L&apos;action est notée dans le journal.
          </>
        }
      >
        <Champ libelle="Nouveau plan">
          <select name="plan" defaultValue={plan === "pro" ? "gratuit" : "pro"} className={cls.champ}>
            <option value="pro">Agence (49 $ par mois)</option>
            <option value="gratuit">Découverte (gratuit, 5 biens)</option>
          </select>
        </Champ>
      </Confirmation>

      <Confirmation
        cible={cible}
        compact={compact}
        variante="danger"
        titre="Suspendre l'abonnement"
        confirmer="Suspendre"
        action={suspendre}
        declencheur={
          <>
            <Ban {...ICONE} />
            Suspendre
          </>
        }
        explication={
          <>
            <strong className="text-texte">{agence}</strong> repasse tout de suite aux limites du plan Découverte (5 biens). Elle garde
            son accès et ses données. « Activer 30 jours » lève la suspension. L&apos;action est notée dans le journal.
          </>
        }
      >
        <Champ libelle="Motif (facultatif)">
          <input name="motif" maxLength={200} className={cls.champ} />
        </Champ>
      </Confirmation>
    </div>
  );
}
