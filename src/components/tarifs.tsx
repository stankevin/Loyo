import Link from "next/link";
import { Check } from "lucide-react";
import { cls } from "@/components/ui";
import { planSurDemande, plans } from "@/config/site";
import { formaterNombre } from "@/lib/format";

// Espace insécable normale (la fine U+202F manque dans la police des titres).
const nombre = (n: number) => formaterNombre(n).replace(/\u202f/g, "\u00a0");

type Offre = {
  nom: string;
  prix: string;
  unite: string;
  texte: string;
  points: string[];
  action: { href: string; libelle: string };
  vedette?: boolean;
};

// Toutes les fonctions sont dans tous les plans : seul le nombre de logements change.
const OFFRES: Offre[] = [
  {
    nom: plans.gratuit.nom,
    prix: "0\u00a0F",
    unite: "pour toujours",
    texte: "Pour essayer Loyo avec tes premiers logements.",
    points: [
      `Jusqu'à ${plans.gratuit.limiteBiens} logements`,
      "Tableau des loyers du mois",
      "Relances WhatsApp en un clic",
      "Lien de rapport pour chaque propriétaire",
    ],
    action: { href: "/inscription", libelle: "Commencer gratuitement" },
  },
  {
    nom: plans.pro.nom,
    prix: `${nombre(plans.pro.prixMensuel)}\u00a0F`,
    unite: "/ mois",
    texte: "Pour une agence qui veut finir le mois l'esprit tranquille.",
    points: [
      `Jusqu'à ${plans.pro.limiteBiens} logements`,
      "Toutes les fonctions de Découverte",
      "Historique des loyers par logement",
      "Sans engagement",
    ],
    action: { href: "/inscription", libelle: "Créer mon agence" },
    vedette: true,
  },
  {
    nom: "Grande agence",
    prix: planSurDemande.nom,
    unite: `à partir de ${nombre(planSurDemande.prixIndicatif)}\u00a0F / mois`,
    texte: "Pour les portefeuilles plus larges.",
    points: [
      `Jusqu'à ${planSurDemande.limiteBiens} logements`,
      "Toutes les fonctions d'Agence",
      "Mise en place faite avec toi",
    ],
    action: { href: "/inscription", libelle: "Commencer gratuitement" },
  },
];

export function TableauTarifs() {
  return (
    <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-3 lg:gap-5">
      {OFFRES.map((o) => (
        <article
          key={o.nom}
          className={`relative flex flex-col rounded-3xl border p-6 sm:p-7 ${
            o.vedette
              ? "border-profond bg-profond text-sur-profond shadow-[0_30px_60px_-30px_rgb(7_61_48/0.6)] lg:-my-3 lg:py-10"
              : "border-bordure bg-surface"
          }`}
        >
          {o.vedette ? (
            <span className="absolute -top-3 left-6 rounded-full bg-cta px-3 py-1 text-xs font-semibold text-sur-cta">
              Recommandé
            </span>
          ) : null}
          <h3 className="text-lg font-semibold">{o.nom}</h3>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
            <span className="chiffres font-titre text-4xl font-bold tracking-tight">{o.prix}</span>
            <span className={`text-sm ${o.vedette ? "text-profond-doux" : "text-texte-doux"}`}>{o.unite}</span>
          </p>
          <p className={`mt-3 text-sm ${o.vedette ? "text-profond-doux" : "text-texte-doux"}`}>{o.texte}</p>
          <ul className="mt-6 space-y-2.5 text-sm">
            {o.points.map((p) => (
              <li key={p} className="flex gap-2.5">
                <Check aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${o.vedette ? "text-cta" : "text-accent"}`} />
                {p}
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="min-h-8 flex-1" />
          <Link
            href={o.action.href}
            className={`w-full ${
              o.vedette
                ? cls.cta + " text-sm"
                : "inline-flex min-h-12 items-center justify-center rounded-xl bg-accent-doux px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-sur-accent"
            }`}
          >
            {o.action.libelle}
          </Link>
        </article>
      ))}
    </div>
  );
}
