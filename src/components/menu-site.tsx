"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, House, KeyRound, LayoutList, Megaphone, ShieldCheck, Tag } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";

// Le menu du site public : les mêmes onglets que l'espace agence (icône + texte, onglet actif en vert pâle).
const ONGLETS = [
  { cle: "haut", href: "/", libelle: "Accueil", Icone: House },
  { cle: "produit", href: "/#produit", libelle: "Produit", Icone: LayoutList },
  { cle: "annonces", href: "/annonces", libelle: "Annonces", Icone: Megaphone },
  { cle: "bailleurs", href: "/#bailleurs", libelle: "Bailleurs", Icone: KeyRound },
  { cle: "securite", href: "/#securite", libelle: "Sécurité", Icone: ShieldCheck },
  { cle: "tarifs", href: "/tarifs", libelle: "Tarifs", Icone: Tag },
  { cle: "questions", href: "/#questions", libelle: "Questions", Icone: CircleHelp },
] as const;

type Cle = (typeof ONGLETS)[number]["cle"];
const SECTIONS: Cle[] = ["produit", "bailleurs", "securite", "questions"];

/** Sur l'accueil, l'onglet actif suit la section lue ; ailleurs, il suit l'adresse. */
function useOngletActif(): Cle | null {
  const chemin = usePathname();
  const [section, setSection] = useState<Cle>("haut");

  useEffect(() => {
    if (chemin !== "/") return;
    const elements = SECTIONS.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => Boolean(e));
    const mettreAJour = () => {
      const repere = window.innerHeight * 0.35;
      let courant: Cle = "haut";
      for (const e of elements) {
        if (e.getBoundingClientRect().top <= repere) courant = e.id as Cle;
      }
      setSection(courant);
    };
    mettreAJour();
    window.addEventListener("scroll", mettreAJour, { passive: true });
    window.addEventListener("resize", mettreAJour);
    return () => {
      window.removeEventListener("scroll", mettreAJour);
      window.removeEventListener("resize", mettreAJour);
    };
  }, [chemin]);

  if (chemin === "/") return section;
  if (chemin === "/tarifs") return "tarifs";
  if (chemin === "/annonces") return "annonces";
  return null;
}

function Onglets({ disposition }: { disposition: "verticale" | "horizontale" }) {
  const actif = useOngletActif();
  const verticale = disposition === "verticale";
  const liste = useRef<HTMLUListElement>(null);

  // Sur la ligne d'onglets du téléphone, l'onglet actif reste visible.
  useEffect(() => {
    if (verticale) return;
    const lien = liste.current?.querySelector<HTMLElement>("[aria-current]");
    const conteneur = liste.current?.parentElement;
    if (!lien || !conteneur) return;
    const cible = lien.offsetLeft - (conteneur.clientWidth - lien.offsetWidth) / 2;
    conteneur.scrollTo({ left: Math.max(0, cible), behavior: "smooth" });
  }, [actif, verticale]);

  return (
    <ul ref={liste} className={verticale ? "space-y-1" : "flex gap-1"}>
      {ONGLETS.map((o) => {
        const estActif = actif === o.cle;
        return (
          <li key={o.cle}>
            <Link
              href={o.href}
              aria-current={estActif ? (o.cle === "tarifs" || o.cle === "haut" || o.cle === "annonces" ? "page" : "location") : undefined}
              className={`flex min-h-11 items-center gap-3 whitespace-nowrap rounded px-3 text-sm font-semibold transition-colors ${
                verticale ? "" : "gap-2"
              } ${estActif ? "bg-accent-doux text-texte" : "text-texte-doux hover:bg-surface-2 hover:text-texte"}`}
            >
              <o.Icone aria-hidden="true" className={`size-[18px] shrink-0 ${estActif ? "text-accent" : ""}`} />
              {o.libelle}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Ordinateur : le menu vertical de la colonne de gauche. */
export function MenuLateral() {
  return (
    <nav aria-label="Site">
      <Suspense fallback={<div className="h-80" />}>
        <Onglets disposition="verticale" />
      </Suspense>
    </nav>
  );
}

/** Téléphone et tablette : les mêmes onglets sur une ligne qui défile. */
export function MenuOnglets() {
  return (
    <nav aria-label="Site" className="overflow-x-auto px-2 py-1.5 [scrollbar-width:none]">
      <Suspense fallback={<div className="h-11" />}>
        <Onglets disposition="horizontale" />
      </Suspense>
    </nav>
  );
}
