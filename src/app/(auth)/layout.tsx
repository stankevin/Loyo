import Link from "next/link";
import { PageRegistre } from "@/components/accueil/registre";
import { Logo } from "@/components/logo";

// Connexion et inscription : le formulaire à gauche, la page du registre à droite (grand écran).
export default function MiseEnPageAuth({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <Link href="/" aria-label="Loyo, accueil" className="self-start rounded-lg">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</main>
        <p className="text-center text-xs text-texte-doux lg:text-left">
          Les données de ton agence sont isolées et hébergées en Europe.
        </p>
      </div>

      <aside className="hidden flex-col justify-center gap-8 bg-profond px-10 py-12 text-sur-profond lg:flex xl:px-14">
        <p className="max-w-md text-4xl font-extrabold leading-tight">Chaque matin, tu sais qui n&apos;a pas payé.</p>
        <div className="max-w-xl">
          <PageRegistre />
          <p className="mt-3 text-sm text-profond-doux">Exemple avec Kaya Immo, une agence fictive de Ouagadougou.</p>
        </div>
      </aside>
    </div>
  );
}
