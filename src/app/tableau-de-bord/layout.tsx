import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { NavigationBas, NavigationLaterale } from "@/components/navigation";
import { exigerUtilisateur } from "@/lib/auth";
import { lireProfil } from "@/lib/donnees";
import { plans } from "@/config/site";
import { seDeconnecter } from "@/app/(auth)/actions";

export default function MiseEnPageEspace({ children }: LayoutProps<"/tableau-de-bord">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Barre latérale : ordinateur */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-bordure bg-surface px-3 py-5 lg:flex pas-a-l-impression">
        <Link href="/tableau-de-bord" className="mb-6 px-3" aria-label="Loyo, ce mois-ci">
          <Logo />
        </Link>
        <NavigationLaterale />
        <div className="mt-auto border-t border-bordure px-3 pt-4">
          <Suspense fallback={<div className="h-10" />}>
            <Agence />
          </Suspense>
          <form action={seDeconnecter} className="mt-3">
            <button type="submit" className="min-h-11 text-sm text-texte-doux hover:text-texte">
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        {/* En-tête : téléphone */}
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-bordure bg-surface px-4 lg:hidden pas-a-l-impression">
          <Link href="/tableau-de-bord" aria-label="Loyo, ce mois-ci">
            <Logo />
          </Link>
          <form action={seDeconnecter}>
            <button type="submit" className="min-h-11 px-2 text-sm text-texte-doux">
              Déconnexion
            </button>
          </form>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 sm:px-6 lg:pb-12 lg:pt-8">{children}</main>
      </div>
      <NavigationBas />
    </div>
  );
}

async function Agence() {
  const { supabase, utilisateur } = await exigerUtilisateur();
  const profil = await lireProfil(supabase, utilisateur.id);
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-medium">{profil.nomAgence}</p>
      <p className="text-xs text-texte-doux">
        Plan {plans[profil.plan].nom} · {profil.limiteBiens} biens max.
      </p>
    </div>
  );
}
