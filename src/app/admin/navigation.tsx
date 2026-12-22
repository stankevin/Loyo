"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Banknote, BadgeCheck, LayoutDashboard, ScrollText, Users } from "lucide-react";

const ONGLETS = [
  { href: "/admin", libelle: "Vue d'ensemble", court: "Vue", Icone: LayoutDashboard },
  { href: "/admin/utilisateurs", libelle: "Utilisateurs", court: "Clients", Icone: Users },
  { href: "/admin/abonnements", libelle: "Abonnements", court: "Abonnés", Icone: BadgeCheck },
  { href: "/admin/paiements", libelle: "Paiements", court: "Paiements", Icone: Banknote },
  { href: "/admin/journal", libelle: "Journal", court: "Journal", Icone: ScrollText },
];

function actif(chemin: string, href: string) {
  return href === "/admin" ? chemin === "/admin" : chemin === href || chemin.startsWith(`${href}/`);
}

export function NavigationAdmin() {
  const chemin = usePathname();
  return (
    <nav aria-label="Navigation admin" className="space-y-1">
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
            <o.Icone size={18} strokeWidth={1.75} aria-hidden="true" className={estActif ? "text-accent" : ""} />
            {o.libelle}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavigationAdminBas() {
  const chemin = usePathname();
  return (
    <nav aria-label="Navigation admin" className="fixed inset-x-0 bottom-0 z-20 border-t border-bordure bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-5">
        {ONGLETS.map((o) => {
          const estActif = actif(chemin, o.href);
          return (
            <li key={o.href}>
              <Link
                href={o.href}
                aria-current={estActif ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                  estActif ? "text-texte" : "text-texte-doux"
                }`}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full ${estActif ? "bg-accent-doux text-accent" : ""}`}>
                  <o.Icone size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                {o.court}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
