import Link from "next/link";
import { Logo } from "@/components/logo";
import { cls } from "@/components/ui";
import { site } from "@/config/site";

const ONGLETS = [
  ["/#produit", "Produit"],
  ["/#bailleurs", "Bailleurs"],
  ["/#securite", "Sécurité"],
  ["/tarifs", "Tarifs"],
] as const;

const lienEntete =
  "inline-flex min-h-11 items-center rounded px-2.5 text-sm font-semibold text-texte-doux transition-colors hover:text-texte sm:px-3";

export default function MiseEnPageSite({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-bordure/70 bg-fond/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-6">
          <Link href="/" aria-label="Loyo, accueil" className="shrink-0 rounded-lg">
            <Logo />
          </Link>
          <nav aria-label="Site" className="flex items-center gap-0.5 lg:gap-1">
            {ONGLETS.map(([href, libelle]) => (
              <Link key={href} href={href} className={`${lienEntete} max-lg:hidden`}>
                {libelle}
              </Link>
            ))}
            <Link href="/connexion" className={lienEntete}>
              Connexion
            </Link>
            <Link href="/inscription" className={`${cls.principal} ml-1 max-sm:hidden`}>
              Créer mon agence
            </Link>
          </nav>
        </div>
        {/* Téléphone et tablette : les mêmes onglets sur une seconde ligne, qui défile si besoin. */}
        <nav aria-label="Sections" className="overflow-x-auto border-t border-bordure/70 lg:hidden">
          <ul className="mx-auto flex max-w-6xl gap-1 px-2 sm:px-4">
            {ONGLETS.map(([href, libelle]) => (
              <li key={href}>
                <Link href={href} className={`${lienEntete} whitespace-nowrap`}>
                  {libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t-2 border-texte">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 font-bold">{site.slogan}.</p>
            <p className="mt-1 text-sm text-texte-doux">Fait pour les agences d&apos;Abidjan.</p>
          </div>
          <ColonnePied titre="Produit">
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
