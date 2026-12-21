"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, ChartColumn, House, KeyRound, Megaphone, Users } from "lucide-react";
import { Suspense } from "react";

const ONGLETS = [
  { href: "/tableau-de-bord", libelle: "Ce mois-ci", Icone: CalendarCheck },
  { href: "/tableau-de-bord/synthese", libelle: "Synthèse", Icone: ChartColumn },
  { href: "/tableau-de-bord/biens", libelle: "Biens", Icone: House },
  { href: "/tableau-de-bord/locataires", libelle: "Locataires", Icone: Users },
  { href: "/tableau-de-bord/proprietaires", libelle: "Propriétaires", Icone: KeyRound },
  { href: "/tableau-de-bord/annonces", libelle: "Annonces", Icone: Megaphone },
] as const;

function actif(chemin: string, href: string) {
  return href === "/tableau-de-bord" ? chemin === href : chemin === href || chemin.startsWith(`${href}/`);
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
            className={`flex min-h-11 items-center gap-3 rounded px-3 text-sm font-semibold transition-colors ${
              estActif ? "bg-accent-doux text-texte" : "text-texte-doux hover:bg-surface-2 hover:text-texte"
            }`}
          >
            <o.Icone aria-hidden="true" className={`size-[18px] shrink-0 ${estActif ? "text-accent" : ""}`} />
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
      className="fixed inset-x-0 bottom-0 z-20 border-t border-bordure bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden pas-a-l-impression"
    >
      <ul className="grid grid-cols-6">
        {ONGLETS.map((o) => {
          const estActif = actif(chemin, o.href);
          return (
            <li key={o.href}>
              <Link
                href={o.href}
                aria-current={estActif ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold leading-tight ${
                  estActif ? "text-accent" : "text-texte-doux"
                }`}
              >
                <span className={`grid h-7 w-11 place-items-center rounded-full transition-colors ${estActif ? "bg-accent-doux" : ""}`}>
                  <o.Icone aria-hidden="true" className="size-[18px]" />
                </span>
                {o.libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
