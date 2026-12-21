import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { cls } from "@/components/ui";
import { site } from "@/config/site";

export default function MiseEnPageSite({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-bordure/70 bg-fond/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-6">
          <Link href="/" aria-label="Loyo, accueil" className="shrink-0 rounded-lg">
            <Logo ville />
          </Link>
          <nav aria-label="Site" className="flex items-center gap-0.5 sm:gap-2">
            <Link
              href="/tarifs"
              className="hidden min-h-11 sm:inline-flex items-center rounded-lg px-2.5 text-sm font-medium text-texte-doux transition-colors hover:text-texte sm:px-3"
            >
              Tarifs
            </Link>
            <Link
              href="/connexion"
              className="inline-flex min-h-11 items-center rounded-lg px-2.5 text-sm font-medium text-texte-doux transition-colors hover:text-texte sm:px-3"
            >
              Connexion
            </Link>
            <Link href="/inscription" className={`${cls.principal} ml-1`}>
              Essayer
              <ArrowRight aria-hidden="true" className="hidden size-4 sm:block" />
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-bordure bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 font-titre font-semibold">{site.slogan}.</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-texte-doux">
              <MapPin aria-hidden="true" className="size-4 text-accent" />
              Fait pour les agences d&apos;Abidjan
            </p>
          </div>
          <ColonnePied titre="Produit">
            <LienPied href="/tarifs">Tarifs</LienPied>
            <LienPied href="/inscription">Créer un compte</LienPied>
            <LienPied href="/connexion">Connexion</LienPied>
          </ColonnePied>
          <ColonnePied titre="Confiance">
            <LienPied href="/confidentialite">
              <ShieldCheck aria-hidden="true" className="size-4 text-accent" />
              Protection des données
            </LienPied>
            <LienPied href="/mentions-legales">Mentions légales</LienPied>
            <LienPied href="/conditions">Conditions d&apos;utilisation</LienPied>
          </ColonnePied>
          <ColonnePied titre="Contact">
            <li className="flex min-h-9 items-center gap-1.5 text-sm text-texte-doux">
              <MessageCircle aria-hidden="true" className="size-4 text-accent" />
              {site.contact}
            </li>
          </ColonnePied>
        </div>
        <div className="border-t border-bordure">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-texte-doux sm:flex-row sm:justify-between sm:px-6">
            <p>
              © {site.nom} · {site.pays}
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
      <p className="text-xs font-semibold uppercase tracking-[0.12em]">{titre}</p>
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
