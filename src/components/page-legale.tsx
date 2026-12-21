import type { ReactNode } from "react";

export function PageLegale({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{titre}</h1>
      <p className="mt-2 text-sm text-texte-doux">
        Document provisoire. Les éléments marqués [À COMPLÉTER] doivent être renseignés avant l&apos;ouverture commerciale.
      </p>
      <div className="mt-8 space-y-6 leading-relaxed text-texte-doux [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-texte">
        {children}
      </div>
    </main>
  );
}
