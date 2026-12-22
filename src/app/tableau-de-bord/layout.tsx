import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { NavigationBas, NavigationLaterale } from "@/components/navigation";
import { estAdmin } from "@/lib/admin";
import { exigerUtilisateur } from "@/lib/auth";
import { lireProfil } from "@/lib/donnees";
import { plans } from "@/config/site";
import { seDeconnecter } from "@/app/(auth)/actions";

export default function MiseEnPageEspace({ children }: LayoutProps<"/tableau-de-bord">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Barre latérale : ordinateur */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-bordure bg-surface px-3 py-5 lg:flex pas-a-l-impression">
        <Link href="/tableau-de-bord" className="mb-8 rounded-lg px-3" aria-label="Loyo, ce mois-ci">
          <Logo />
        </Link>
        <NavigationLaterale />
        <div className="mt-auto">
          <Suspense fallback={null}>
            <LienAdmin className="mb-2 flex min-h-11 items-center gap-3 rounded px-3 text-sm font-semibold text-texte-doux transition-colors hover:bg-surface-2 hover:text-texte" />
          </Suspense>
          <Suspense fallback={<div className="h-16 rounded-lg bg-surface-2" />}>
            <Agence />
          </Suspense>
          <form action={seDeconnecter} className="mt-2">
            <button
              type="submit"
              className="flex min-h-11 w-full items-center gap-3 rounded px-3 text-sm font-medium text-texte-doux transition-colors hover:bg-surface-2 hover:text-texte"
            >
              <LogOut aria-hidden="true" className="size-[18px]" />
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        {/* En-tête : téléphone */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-bordure bg-fond/90 px-4 backdrop-blur-md lg:hidden pas-a-l-impression">
          <Link href="/tableau-de-bord" aria-label="Loyo, ce mois-ci" className="rounded-lg">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <Suspense fallback={null}>
              <LienAdmin className="flex min-h-11 items-center gap-2 rounded px-2 text-sm font-semibold text-accent" />
            </Suspense>
            <form action={seDeconnecter}>
              <button
                type="submit"
                aria-label="Se déconnecter"
                className="grid size-11 place-items-center rounded text-texte-doux transition-colors hover:bg-surface-2 hover:text-texte"
              >
                <LogOut aria-hidden="true" className="size-5" />
              </button>
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">{children}</main>
      </div>
      <NavigationBas />
    </div>
  );
}

/** Visible par les admins seulement. Un simple raccourci : /admin garde ses propres contrôles. */
async function LienAdmin({ className }: { className: string }) {
  const { supabase } = await exigerUtilisateur();
  if (!(await estAdmin(supabase))) return null;
  return (
    <Link href="/admin" className={className}>
      <ShieldCheck aria-hidden="true" className="size-[18px] shrink-0" />
      Espace admin
    </Link>
  );
}

async function Agence() {
  const { supabase, utilisateur } = await exigerUtilisateur();
  const profil = await lireProfil(supabase, utilisateur.id);
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg bg-surface-2 p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded bg-accent font-bold text-sur-accent">
        {profil.nomAgence.trim().charAt(0).toUpperCase() || "L"}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{profil.nomAgence}</p>
        <p className="truncate text-xs text-texte-doux">
          Plan {plans[profil.plan].nom}, {profil.limiteBiens} biens
        </p>
      </div>
    </div>
  );
}
