import type { Metadata } from "next";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { exigerAdmin } from "@/lib/admin";
import { seDeconnecter } from "@/app/(auth)/actions";
import { NavigationAdmin, NavigationAdminBas } from "./navigation";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s, admin Loyo" },
  robots: { index: false, follow: false },
};

// Tout l'espace admin, barre latérale comprise, n'est rendu qu'APRÈS la
// vérification est_admin() : un compte normal ne voit qu'une 404.
export default function MiseEnPageAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-dvh" />}>
      <Porte>{children}</Porte>
    </Suspense>
  );
}

async function Porte({ children }: { children: React.ReactNode }) {
  const { utilisateur } = await exigerAdmin();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-bordure bg-surface px-3 py-5 lg:flex">
        <div className="mb-8 flex items-center gap-2 px-3">
          <Link href="/admin" aria-label="Loyo admin, vue d'ensemble" className="rounded-lg">
            <Logo />
          </Link>
          <BadgeAdmin />
        </div>
        <NavigationAdmin />
        <div className="mt-auto space-y-1 border-t border-bordure pt-3">
          <p className="truncate px-3 text-xs text-texte-doux" title={utilisateur.email ?? undefined}>
            {utilisateur.email}
          </p>
          <Link href="/tableau-de-bord" className="flex min-h-11 items-center rounded px-3 text-sm font-medium text-texte-doux hover:bg-surface-2 hover:text-texte">
            Aller à l&apos;espace agence
          </Link>
          <form action={seDeconnecter}>
            <button
              type="submit"
              className="flex min-h-11 w-full items-center gap-3 rounded px-3 text-sm font-medium text-texte-doux hover:bg-surface-2 hover:text-texte"
            >
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-bordure bg-fond/90 px-4 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2">
            <Link href="/admin" aria-label="Loyo admin, vue d'ensemble" className="rounded-lg">
              <Logo />
            </Link>
            <BadgeAdmin />
          </div>
          <form action={seDeconnecter}>
            <button type="submit" aria-label="Se déconnecter" className="grid size-11 place-items-center rounded text-texte-doux hover:bg-surface-2 hover:text-texte">
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </form>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">{children}</main>
      </div>
      <NavigationAdminBas />
    </div>
  );
}

function BadgeAdmin() {
  return (
    <span className="rounded-[3px] bg-profond px-1.5 py-0.5 text-[11px] font-bold text-sur-profond">Admin</span>
  );
}
