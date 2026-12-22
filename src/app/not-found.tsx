import Link from "next/link";
import { Logo } from "@/components/logo";
import { cls } from "@/components/ui";

export default function PageIntrouvable() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-16">
      <Link href="/" className="mb-10 self-start rounded-lg" aria-label="Loyo, accueil">
        <Logo />
      </Link>
      <p className="chiffres text-sm font-semibold text-texte-doux">Erreur 404</p>
      <h1 className="mt-2 text-3xl">Cette page n&apos;existe pas</h1>
      <p className="mt-3 text-texte-doux">L&apos;adresse est peut-être mal recopiée, ou la page a été déplacée.</p>
      <Link href="/" className={`${cls.principal} mt-8 self-start`}>
        Revenir à l&apos;accueil
      </Link>
    </main>
  );
}
