import Link from "next/link";
import { Logo } from "@/components/logo";
import { cls } from "@/components/ui";
import { site } from "@/config/site";

export default function MiseEnPageSite({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-bordure bg-fond">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="Loyo, accueil">
            <Logo />
          </Link>
          <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
            <Link href="/tarifs" className="hidden min-h-11 items-center px-3 text-sm text-texte-doux hover:text-texte sm:inline-flex">
              Tarifs
            </Link>
            <Link href="/connexion" className="inline-flex min-h-11 items-center px-3 text-sm text-texte-doux hover:text-texte">
              Connexion
            </Link>
            <Link href="/inscription" className={cls.principal}>
              Essayer
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-bordure bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-6">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-texte-doux">{site.slogan}.</p>
            <p className="mt-3 text-sm text-texte-doux">Fait pour les agences d&apos;Abidjan.</p>
          </div>
          <div>
            <p className="text-sm font-medium">Produit</p>
            <ul className="mt-2 space-y-1 text-sm text-texte-doux">
              <li><Link href="/tarifs" className="inline-flex min-h-9 items-center hover:text-texte">Tarifs</Link></li>
              <li><Link href="/inscription" className="inline-flex min-h-9 items-center hover:text-texte">Créer un compte</Link></li>
              <li><Link href="/connexion" className="inline-flex min-h-9 items-center hover:text-texte">Connexion</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">Informations</p>
            <ul className="mt-2 space-y-1 text-sm text-texte-doux">
              <li><Link href="/mentions-legales" className="inline-flex min-h-9 items-center hover:text-texte">Mentions légales</Link></li>
              <li><Link href="/confidentialite" className="inline-flex min-h-9 items-center hover:text-texte">Confidentialité</Link></li>
              <li><Link href="/conditions" className="inline-flex min-h-9 items-center hover:text-texte">Conditions d&apos;utilisation</Link></li>
              <li className="pt-1">Contact : {site.contact}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-bordure">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-texte-doux sm:px-6">
            © {site.nom} · {site.pays}
          </p>
        </div>
      </footer>
    </div>
  );
}
