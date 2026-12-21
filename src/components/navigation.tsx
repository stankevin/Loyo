"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const ONGLETS = [
  { href: "/tableau-de-bord", libelle: "Ce mois-ci", icone: "M4 5h16v14H4zM4 9h16M9 13h2M13 13h2M9 16h2" },
  { href: "/tableau-de-bord/biens", libelle: "Biens", icone: "M4 11l8-6 8 6v8H4zM10 19v-5h4v5" },
  { href: "/tableau-de-bord/locataires", libelle: "Locataires", icone: "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5" },
  { href: "/tableau-de-bord/proprietaires", libelle: "Propriétaires", icone: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M13.5 15c.8-.4 1.6-.5 2.5-.5 2.7 0 4.9 1.5 5.5 4.5" },
] as const;

function actif(chemin: string, href: string) {
  return href === "/tableau-de-bord" ? chemin === href : chemin === href || chemin.startsWith(`${href}/`);
}

function Icone({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 fill-none stroke-current" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** Barre latérale (ordinateur). L'onglet actif dépend de l'URL : lu dans un Suspense. */
export function NavigationLaterale() {
  return (
    <Suspense fallback={<Laterale chemin="" />}>
      <LateraleActive />
    </Suspense>
  );
}

function LateraleActive() {
  return <Laterale chemin={usePathname()} />;
}

function Laterale({ chemin }: { chemin: string }) {
  return (
    <nav aria-label="Navigation principale" className="space-y-1">
      {ONGLETS.map((o) => {
        const estActif = actif(chemin, o.href);
        return (
          <Link
            key={o.href}
            href={o.href}
            aria-current={estActif ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium ${
              estActif ? "bg-accent-doux text-accent" : "text-texte-doux hover:bg-surface-2 hover:text-texte"
            }`}
          >
            <Icone d={o.icone} />
            {o.libelle}
          </Link>
        );
      })}
    </nav>
  );
}

/** Barre d'onglets en bas (téléphone). */
export function NavigationBas() {
  return (
    <Suspense fallback={<Bas chemin="" />}>
      <BasActive />
    </Suspense>
  );
}

function BasActive() {
  return <Bas chemin={usePathname()} />;
}

function Bas({ chemin }: { chemin: string }) {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-bordure bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden pas-a-l-impression"
    >
      <ul className="grid grid-cols-4">
        {ONGLETS.map((o) => {
          const estActif = actif(chemin, o.href);
          return (
            <li key={o.href}>
              <Link
                href={o.href}
                aria-current={estActif ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  estActif ? "text-accent" : "text-texte-doux"
                }`}
              >
                <Icone d={o.icone} />
                {o.libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
