import Link from "next/link";
import { Logo } from "@/components/logo";
import { MenuLateral, MenuOnglets } from "@/components/menu-site";
import { cls } from "@/components/ui";
import { site } from "@/config/site";

export default function MiseEnPageSite({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      {/* Ordinateur : menu vertical fixe à gauche. */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-bordure bg-surface px-3 py-5 lg:flex">
        <Link href="/" aria-label="Loyo, accueil" className="mb-6 inline-flex px-3">
          <Logo />
        </Link>
        <MenuLateral />
        <div className="mt-auto space-y-2 border-t border-bordure px-1 pt-4">
          <Link href="/inscription" className={`${cls.principal} w-full`}>
            Créer mon agence
          </Link>
          <Link href="/connexion" className={`${cls.secondaire} w-full`}>
            Connexion
          </Link>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
      {/* Téléphone et tablette : logo, connexion, puis les onglets sur une ligne. */}
      <header className="sticky top-0 z-30 border-b border-bordure/70 bg-fond/95 backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="Loyo, accueil" className="shrink-0 rounded-lg">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/connexion"
              className="inline-flex min-h-11 items-center rounded px-3 text-sm font-semibold text-texte-doux hover:text-texte"
            >
              Connexion
            </Link>
            <Link href="/inscription" className={`${cls.principal} max-sm:hidden`}>
              Créer mon agence
            </Link>
          </div>
        </div>
        <div className="border-t border-bordure/70">
          <MenuOnglets />
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t-2 border-texte">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 font-bold">{site.slogan}.</p>
            <p className="mt-1 text-sm text-texte-doux">Fait pour les agences de Ouagadougou.</p>
          </div>
          <ColonnePied titre="Produit">
            <LienPied href="/annonces">Logements à louer</LienPied>
            <LienPied href="/tarifs">Tarifs</LienPied>
            <LienPied href="/inscription">Créer un compte</LienPied>
            <LienPied href="/connexion">Connexion</LienPied>
          </ColonnePied>
          <ColonnePied titre="Confiance">
            <LienPied href="/confidentialite">
              Protection des données
            </LienPied>
            <LienPied href="/mentions-legales">Mentions légales</LienPied>
            <LienPied href="/conditions">Conditions d&apos;utilisation</LienPied>
          </ColonnePied>
          <ColonnePied titre="Contact">
            <li>
              <a
                href={site.contactWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="chiffres inline-flex min-h-11 items-center text-sm text-texte-doux transition-colors hover:text-texte"
              >
                WhatsApp {site.contact}
                <span className="sr-only"> (nouvelle fenêtre)</span>
              </a>
            </li>
          </ColonnePied>
        </div>
        <div className="border-t border-bordure">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-texte-doux sm:flex-row sm:justify-between sm:px-6">
            <p>
              © {site.nom}, {site.pays}
            </p>
            <p>Conçu pour les agences qui gèrent 30 à 200 logements</p>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

function ColonnePied({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-bold">{titre}</p>
      <ul className="mt-3 space-y-0.5">{children}</ul>
    </div>
  );
}

function LienPied({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-flex min-h-9 items-center gap-1.5 text-sm text-texte-doux transition-colors hover:text-texte"
      >
        {children}
      </Link>
    </li>
  );
}
