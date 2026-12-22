"use client";

import { cls } from "@/components/ui";

export default function ErreurAdmin({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className={`${cls.carte} px-5 py-10`}>
      <h1 className="text-xl font-bold">Les données admin n&apos;ont pas pu être lues</h1>
      <p className="mt-2 max-w-md text-sm text-texte-doux">
        La base n&apos;a pas répondu, ou ta session a expiré. Réessaie ; si ça continue, reconnecte-toi.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className={cls.principal}>
          Réessayer
        </button>
        <a href="/connexion" className={cls.secondaire}>
          Me reconnecter
        </a>
      </div>
    </div>
  );
}
