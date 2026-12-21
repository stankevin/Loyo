import Link from "next/link";
import { cls } from "@/components/ui";
import { planSurDemande, plans } from "@/config/site";
import { formaterNombre } from "@/lib/format";

// Espace insécable normale entre les milliers (plus sûre que la fine U+202F dans les gros corps).
const nombre = (n: number) => formaterNombre(n).replace(/\u202f/g, "\u00a0");

type Offre = {
  nom: string;
  prix: string;
  unite: string;
  logements: string;
  miseEnPlace: string;
  pourQui: string;
  action: { href: string; libelle: string };
  recommande?: boolean;
};

// Toutes les fonctions sont dans tous les plans : seuls le nombre de logements et le prix changent.
const OFFRES: Offre[] = [
  {
    nom: plans.gratuit.nom,
    prix: "0\u00a0F",
    unite: "gratuit, sans limite de durée",
    logements: `Jusqu'à ${plans.gratuit.limiteBiens}`,
    miseEnPlace: "Seul, en quelques minutes",
    pourQui: "Essayer Loyo avec tes premiers logements.",
    action: { href: "/inscription", libelle: "Commencer gratuitement" },
  },
  {
    nom: plans.pro.nom,
    prix: `${nombre(plans.pro.prixMensuel)}\u00a0F`,
    unite: "par mois, sans engagement",
    logements: `Jusqu'à ${plans.pro.limiteBiens}`,
    miseEnPlace: "Seul, en quelques minutes",
    pourQui: "Une agence qui veut finir le mois sans courir après les loyers.",
    action: { href: "/inscription", libelle: "Créer mon agence" },
    recommande: true,
  },
  {
    nom: "Grande agence",
    prix: planSurDemande.nom,
    unite: `à partir de ${nombre(planSurDemande.prixIndicatif)}\u00a0F par mois`,
    logements: `Jusqu'à ${planSurDemande.limiteBiens}`,
    miseEnPlace: "Avec nous, logement par logement",
    pourQui: "Les portefeuilles plus larges, à reprendre depuis un cahier ou Excel.",
    action: { href: "/inscription", libelle: "Commencer gratuitement" },
  },
];

/** Les plans comme les colonnes d'un registre : mêmes lignes, côte à côte. */
export function TableauTarifs() {
  return (
    <div className="mt-10 grid border-y border-bordure md:grid-cols-3">
      {OFFRES.map((o) => (
        <article
          key={o.nom}
          aria-label={`Plan ${o.nom}`}
          className={`flex flex-col border-bordure px-1 py-7 max-md:not-last:border-b md:px-6 md:not-first:border-l ${
            o.recommande ? "md:-mt-px md:border-t-[3px] md:border-t-accent md:bg-surface" : ""
          }`}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-xl">{o.nom}</h3>
            {o.recommande ? <span className="text-sm font-semibold text-accent">Recommandé</span> : null}
          </div>
          <p className="chiffres mt-4 text-4xl font-extrabold tracking-tight">{o.prix}</p>
          <p className="mt-1 text-sm text-texte-doux">{o.unite}</p>
          <dl className="mt-6 divide-y divide-bordure border-t border-bordure text-sm">
            <Ligne terme="Logements" valeur={o.logements} />
            <Ligne terme="Mise en place" valeur={o.miseEnPlace} />
            <Ligne terme="Pour qui" valeur={o.pourQui} />
          </dl>
          <div className="min-h-6 flex-1" />
          <Link href={o.action.href} className={`${o.recommande ? cls.principal : cls.secondaire} w-full`}>
            {o.action.libelle}
          </Link>
        </article>
      ))}
    </div>
  );
}

function Ligne({ terme, valeur }: { terme: string; valeur: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 md:grid-cols-1 md:gap-0.5">
      <dt className="text-texte-doux">{terme}</dt>
      <dd>{valeur}</dd>
    </div>
  );
}
