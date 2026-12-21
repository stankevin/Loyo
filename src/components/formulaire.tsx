"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { Etat } from "@/lib/validation";
import { cls } from "@/components/ui";

type Action = (etat: Etat, donnees: FormData) => Promise<Etat>;

/**
 * Un formulaire branché sur une Server Action.
 * Affiche l'erreur (ou le succès) renvoyé par le serveur, garde les champs saisis.
 */
export function Formulaire({
  action,
  children,
  className = "space-y-4",
  surSucces,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  surSucces?: () => void;
}) {
  const [etat, envoyer] = useActionState(action, {});
  const dejaSignale = useRef<Etat | null>(null);

  useEffect(() => {
    if (etat.succes && surSucces && dejaSignale.current !== etat) {
      dejaSignale.current = etat;
      surSucces();
    }
  }, [etat, surSucces]);

  return (
    <form action={envoyer} className={className} noValidate>
      {children}
      {etat.erreur ? (
        <p role="alert" className="rounded-lg bg-danger-doux px-3 py-2 text-sm text-danger">
          {etat.erreur}
        </p>
      ) : null}
      {etat.succes ? (
        <p role="status" className="rounded-lg bg-succes-doux px-3 py-2 text-sm text-succes">
          {etat.succes}
        </p>
      ) : null}
    </form>
  );
}

export function BoutonEnvoi({
  children,
  variante = "principal",
  className = "",
  confirmation,
}: {
  children: ReactNode;
  variante?: "principal" | "secondaire" | "danger";
  className?: string;
  confirmation?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${cls[variante]} ${className}`}
      onClick={(e) => {
        if (confirmation && !window.confirm(confirmation)) e.preventDefault();
      }}
    >
      {pending ? "Un instant…" : children}
    </button>
  );
}

/** Copie un texte dans le presse-papiers, avec un retour visible. */
export function BoutonCopier({
  texte,
  libelle,
  className = cls.secondaire,
}: {
  texte: string;
  libelle: string;
  className?: string;
}) {
  const [copie, setCopie] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texte);
        } catch {
          window.prompt("Copie ce lien :", texte);
        }
        setCopie(true);
        window.setTimeout(() => setCopie(false), 2000);
      }}
    >
      {copie ? "Lien copié" : libelle}
    </button>
  );
}
