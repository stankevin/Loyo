import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { MessageRelance, PageRegistre } from "@/components/accueil/registre";
import { TableauTarifs } from "@/components/tarifs";
import { BadgeStatut, cls } from "@/components/ui";
import { plans } from "@/config/site";
import { formaterMontant } from "@/lib/format";
import photoLagune from "@/assets/photos/abidjan-lagune.webp";

// Direction « Le registre » : voir docs/direction-design.md.
/** Le bouton clair posé sur le vert forêt (ouverture et dernier appel). */
const boutonPousse =
  "inline-flex min-h-12 items-center justify-center rounded bg-pousse px-6 text-base font-bold text-profond transition-colors hover:bg-sur-profond focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pousse";

export default function Accueil() {
  return (
    <main className="overflow-x-clip">
      <Ouverture />
      <Section id="produit" titre="Ce que Loyo remplace">
        <Remplace />
      </Section>
      <Section id="matinee" titre="Ta matinée avec Loyo">
        <Matinee />
      </Section>
      <Section id="abidjan" titre="Fait pour Abidjan">
        <Abidjan />
      </Section>
      <Section id="annonces" titre="Tes logements libres, en annonces">
        <AnnoncesAccueil />
      </Section>
      <Section id="bailleurs" titre="Le rapport du propriétaire" teinte>
        <Proprietaire />
      </Section>
      <Section id="securite" titre="Sécurité">
        <Securite />
      </Section>
      <Section id="tarifs" titre="Tarifs">
        <p className="max-w-xl text-lg text-texte-doux">
          Toutes les fonctions sont dans chaque plan. Seuls le nombre de logements et le prix changent.
        </p>
        <TableauTarifs />
        <p className="mt-5 text-sm text-texte-doux">
          <Link href="/tarifs" className={cls.lien}>
            Voir le détail des tarifs
          </Link>
          , ce qui est inclus et ce qui ne l&apos;est pas encore.
        </p>
      </Section>
      <Section id="questions" titre="Questions">
        <Questions />
      </Section>
      <DernierAppel />
    </main>
  );
}

/* ─── Ouverture : le titre et la page du registre ──────────────────────── */

function Ouverture() {
  return (
    <section className="bg-profond text-sur-profond">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-24 lg:pt-20">
      <div className="lg:pt-4">
        <h1 className="text-[2.6rem] leading-[1.04] sm:text-6xl">Chaque matin, tu sais qui n&apos;a pas payé son loyer.</h1>
        <p className="mt-6 max-w-[34rem] text-lg text-profond-doux sm:text-xl sm:leading-relaxed">
          Loyo tient le registre des loyers de ton agence. Les retards en haut, la relance WhatsApp déjà écrite, le
          paiement noté le jour même.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href="/inscription" className={boutonPousse}>
            Créer mon agence
          </Link>
          <Link
            href="/tarifs"
            className="inline-flex min-h-11 items-center font-semibold text-sur-profond underline decoration-pousse decoration-2 underline-offset-4 hover:text-pousse"
          >
            Voir les tarifs
          </Link>
        </div>
        <p className="mt-4 text-sm text-profond-doux">
          Gratuit jusqu&apos;à {plans.gratuit.limiteBiens} logements, sans carte bancaire. Pour les agences qui gèrent
          30 à 200 logements.
        </p>
      </div>
      <PageRegistre />
      </div>
    </section>
  );
}

/* ─── Cadre commun : le titre dans la colonne de gauche, comme un registre ─ */

function Section({
  id,
  titre,
  teinte = false,
  children,
}: {
  id: string;
  titre: string;
  /** Fond vert pâle sur toute la largeur, pour une section à faire ressortir. */
  teinte?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`titre-${id}`}
      className={`scroll-mt-32 lg:scroll-mt-0 ${teinte ? "bg-accent-doux" : ""}`}
    >
      <div
        className={`mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[15rem_1fr] lg:gap-12 ${
          teinte ? "" : "border-t-2 border-accent"
        }`}
      >
        <h2 id={`titre-${id}`} className="text-[1.75rem] leading-tight sm:text-3xl">
          {titre}
        </h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

/* ─── Ce que Loyo remplace ─────────────────────────────────────────────── */

const REMPLACE: [string, string][] = [
  ["Le cahier raturé, les montants retrouvés de mémoire", "Le tableau du mois, avec les retards en premier"],
  ["Les appels à chaque locataire en fin de mois", "La relance WhatsApp, message déjà écrit"],
  ["Les preuves de paiement perdues dans les discussions", "Chaque paiement noté le jour même, même partiel"],
  ["Le propriétaire qui appelle pour savoir où en sont ses loyers", "Un lien où il les voit seul, sans compte"],
];

function Remplace() {
  return (
    <table className="w-full border-collapse text-left">
      <thead className="max-md:sr-only">
        <tr className="border-b border-bordure text-sm text-texte-doux">
          <th scope="col" className="pb-3 pr-6 font-semibold">
            Avant
          </th>
          <th scope="col" className="pb-3 font-semibold">
            Avec Loyo
          </th>
        </tr>
      </thead>
      <tbody>
        {REMPLACE.map(([avant, apres]) => (
          <tr key={avant} className="border-b border-bordure max-md:grid max-md:py-4">
            <td className="text-texte-doux md:w-1/2 md:py-4 md:pr-6">
              <span className="sr-only">Avant : </span>
              {avant}
            </td>
            <td className="font-semibold max-md:mt-1 md:py-4">
              <span className="sr-only">Avec Loyo : </span>
              {apres}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ─── Ta matinée : une vraie suite, donc les heures servent de repères ─── */

function Matinee() {
  return (
    <ol className="divide-y divide-bordure border-b border-bordure">
      <Moment heure="8 h 10" titre="Tu ouvres le registre de décembre">
        <p>
          Trois loyers ne sont pas réglés, 230&nbsp;000&nbsp;F au total. Ils sont en haut de la liste, avec la date à
          laquelle ils étaient dus.
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-texte">Adjoua Koné</span>
          <span className="chiffres">75&nbsp;000&nbsp;F</span>
          <BadgeStatut statut="en_retard" />
        </p>
      </Moment>
      <Moment heure="8 h 12" titre="Tu relances sur WhatsApp">
        <p>Un clic sur « Relancer » : WhatsApp s&apos;ouvre avec ce message, son prénom, le mois et le montant.</p>
        <div className="mt-4">
          <MessageRelance />
        </div>
      </Moment>
      <Moment heure="14 h 00" titre="Tu notes le paiement">
        <p>
          Adjoua passe à l&apos;agence et paie en espèces. Tu cliques sur « Encaisser », tu notes 75&nbsp;000&nbsp;F :
          son loyer passe à Payé et le total du mois se met à jour.
        </p>
      </Moment>
    </ol>
  );
}

function Moment({ heure, titre, children }: { heure: string; titre: string; children: ReactNode }) {
  return (
    <li className="grid gap-x-6 gap-y-1 py-6 sm:grid-cols-[6rem_1fr]">
      <span className="chiffres text-lg font-extrabold text-accent">{heure}</span>
      <div>
        <h3 className="text-xl">{titre}</h3>
        <div className="mt-2 max-w-xl text-texte-doux">{children}</div>
      </div>
    </li>
  );
}

/* ─── Fait pour Abidjan ────────────────────────────────────────────────── */

const FAITS: [string, string][] = [
  ["Des montants en FCFA", "Alignés en colonnes, sans centimes."],
  ["Des numéros +225", "Tu tapes 07 00 00 00 00, Loyo comprend."],
  ["Espèces, Mobile Money, virement", "Et les paiements en plusieurs fois."],
  ["WhatsApp d'abord", "Le canal que tes locataires lisent vraiment."],
];

function Abidjan() {
  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_19rem]">
      <div>
        <p className="max-w-xl text-lg text-texte-doux">
          Des locataires à Marcory, Cocody ou Yopougon. Des propriétaires à Paris ou à Montréal. Des loyers payés en
          espèces au comptoir de l&apos;agence. Loyo part de là.
        </p>
        <figure className="mt-8">
          <Image
            src={photoLagune}
            alt="Abidjan vu d'en haut : le boulevard au bord de la lagune Ébrié, les tours du Plateau et la cathédrale Saint-Paul."
            placeholder="blur"
            sizes="(min-width: 1280px) 560px, (min-width: 1024px) 700px, 100vw"
            className="aspect-[16/10] w-full rounded-lg object-cover object-[50%_62%]"
          />
          <figcaption className="mt-2 text-xs text-texte-doux">
            Le Plateau et la lagune Ébrié. Photo de djebi abraham philippe, sur Unsplash.
          </figcaption>
        </figure>
      </div>
      <dl className="self-start divide-y divide-bordure border-y border-bordure">
        {FAITS.map(([terme, definition]) => (
          <div key={terme} className="py-4">
            <dt className="font-bold">{terme}</dt>
            <dd className="mt-0.5 text-texte-doux">{definition}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ─── Le rapport du propriétaire ───────────────────────────────────────── */

const RAPPORT: [string, string, string][] = [
  ["Villa Les Flamboyants", "Cocody, 450\u00a0000\u00a0F", "payee"],
  ["Appartement A3", "Riviera, 180\u00a0000\u00a0F", "payee"],
  ["Appartement B1", "Riviera, reste 75\u00a0000\u00a0F", "partielle"],
];

/* ─── Annonces : la page publique des logements libres ──────────────────── */

const POINTS_ANNONCES: [string, string][] = [
  ["Une page à ton nom", "Tous tes logements libres, avec photos, loyer, caution et avance. Tu partages un seul lien."],
  ["Les intéressés t'écrivent sur WhatsApp", "Le message cite déjà le logement et son loyer : tu sais de quoi on te parle."],
  ["Rien de privé n'est montré", "Ni le nom interne du bien, ni l'adresse, ni le propriétaire. Un logement loué disparaît de lui-même."],
];

function AnnoncesAccueil() {
  const loyer = 180_000;
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[1fr_21rem]">
      <div>
        <p className="max-w-xl text-lg text-texte-doux">
          Un logement se libère ? Tu remplis le loyer, les pièces et les équipements, tu ajoutes les photos depuis ton
          téléphone, et tu publies. Ton lien se partage sur WhatsApp, Facebook ou en statut.
        </p>
        <dl className="mt-6 max-w-xl border-t border-bordure">
          {POINTS_ANNONCES.map(([terme, definition]) => (
            <div key={terme} className="border-b border-bordure py-4">
              <dt className="font-bold">{terme}</dt>
              <dd className="mt-1 text-texte-doux">{definition}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/inscription" className={cls.principal}>
            Publier mes logements libres
          </Link>
          <Link href="/annonces" className={`${cls.lien} inline-flex min-h-11 items-center`}>
            Voir les logements à louer
          </Link>
        </div>
      </div>

      <figure>
        <div className="overflow-hidden rounded-lg border border-bordure bg-surface">
          <div className="bg-profond px-4 py-4 text-sur-profond">
            <p className="text-sm text-profond-doux">Kaya Immo</p>
            <p className="text-xl font-extrabold">3 logements à louer</p>
          </div>
          <div className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-lg font-extrabold">Appartement, Riviera</p>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[3px] bg-succes-doux px-2 py-0.5 text-xs font-semibold text-succes ring-1 ring-current/25 ring-inset">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                Libre maintenant
              </span>
            </div>
            <p className="mt-0.5">
              <span className="chiffres text-2xl font-extrabold">{formaterMontant(loyer)}</span>
              <span className="text-sm text-texte-doux"> par mois</span>
            </p>
            <dl className="mt-3 divide-y divide-bordure border-y border-bordure text-sm">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-texte-doux">Pièces</dt>
                <dd>2 chambres, 1 douche</dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-texte-doux">À l&apos;entrée</dt>
                <dd className="chiffres font-bold">{formaterMontant(loyer * 3)}</dd>
              </div>
            </dl>
            <p className="mt-3 rounded bg-accent px-3 py-2.5 text-center text-sm font-semibold text-sur-accent">
              Demander une visite
            </p>
          </div>
        </div>
        <figcaption className="mt-2 text-sm text-texte-doux">
          Ce que voit un futur locataire, avec des données d&apos;exemple.
        </figcaption>
      </figure>
    </div>
  );
}

function Proprietaire() {
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[1fr_21rem]">
      <div className="max-w-xl">
        <p className="text-lg text-texte-doux">
          Tu envoies au propriétaire un lien privé sur WhatsApp. Il voit ce qui est encaissé, ce qui reste à payer et
          ce qui est en retard, pour ses logements seulement. Sans compte et sans mot de passe.
        </p>
        <p className="mt-4 text-texte-doux">
          La page s&apos;imprime proprement, pour ceux qui préfèrent le papier. Si le lien est partagé par erreur, tu
          en crées un nouveau : l&apos;ancien cesse aussitôt de fonctionner.
        </p>
      </div>

      <figure>
        <div className="rounded-lg border border-bordure bg-surface p-4">
          <p className="text-sm text-texte-doux">Rapport de Kaya Immo</p>
          <p className="text-xl font-extrabold">Aya Kouassi</p>
          <div className="mt-4 rounded-lg bg-profond p-4 text-sur-profond">
            <p className="text-sm text-profond-doux">Encaissé en décembre</p>
            <p className="chiffres text-3xl font-extrabold">730&nbsp;000&nbsp;F</p>
            <p className="chiffres text-sm text-profond-doux">sur 805&nbsp;000&nbsp;F attendus</p>
            <span aria-hidden="true" className="mt-3 block h-1.5 overflow-hidden rounded-full bg-sur-profond/15">
              <span className="block h-full w-[91%] rounded-full bg-pousse" />
            </span>
          </div>
          <ul className="mt-2 divide-y divide-bordure">
            {RAPPORT.map(([bien, detail, statut]) => (
              <li key={bien} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{bien}</span>
                  <span className="chiffres block text-sm text-texte-doux">{detail}</span>
                </span>
                <BadgeStatut statut={statut} />
              </li>
            ))}
          </ul>
        </div>
        <figcaption className="mt-2 text-xs text-texte-doux">
          Ce que voit le propriétaire, avec les données d&apos;exemple.
        </figcaption>
      </figure>
    </div>
  );
}

/* ─── Sécurité : seulement des faits vérifiables dans le code ─────────── */

const SECURITE: [string, string][] = [
  [
    "Chaque agence est isolée",
    "C'est la base de données elle-même qui refuse de montrer tes locataires, tes montants et tes propriétaires à un autre compte.",
  ],
  ["Hébergé en Europe", "Les données sont stockées par Supabase à Paris. Les échanges avec Loyo sont chiffrés."],
  [
    "Un lien secret par propriétaire",
    "Il ne montre que ses logements. Si le lien circule par erreur, tu en crées un nouveau et l'ancien ne marche plus.",
  ],
  ["Ton mot de passe reste à toi", "Il n'est jamais enregistré en clair, et personne chez Loyo ne peut le lire."],
];

function Securite() {
  return (
    <>
      <dl className="grid gap-x-10 border-t border-bordure md:grid-cols-2">
        {SECURITE.map(([terme, definition]) => (
          <div key={terme} className="border-b border-bordure py-5">
            <dt className="text-lg font-bold">{terme}</dt>
            <dd className="mt-1 max-w-md text-texte-doux">{definition}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-texte-doux">
        <Link href="/confidentialite" className={cls.lien}>
          Lire la politique de confidentialité
        </Link>
      </p>
    </>
  );
}

/* ─── Questions ────────────────────────────────────────────────────────── */

const FAQ: [string, string][] = [
  [
    "Où sont stockées mes données\u00a0?",
    "Dans une base de données hébergée par Supabase, en Europe (Paris). Les échanges avec Loyo sont chiffrés.",
  ],
  [
    "Les données de mon agence sont-elles isolées\u00a0?",
    "Oui. Chaque agence a son espace séparé, et c'est la base de données elle-même qui refuse toute lecture venant d'un autre compte : personne d'autre ne voit tes locataires, tes montants ni tes propriétaires.",
  ],
  [
    "Loyo envoie-t-il des messages tout seul\u00a0?",
    "Non. Le bouton « Relancer » ouvre WhatsApp avec le message prêt. C'est toi qui l'envoies, depuis ton numéro, quand tu le décides.",
  ],
  [
    "Mes locataires peuvent-ils payer en ligne\u00a0?",
    "Pas encore. Loyo sert à suivre les loyers : tu notes les paiements reçus en espèces, Mobile Money ou virement, même partiels.",
  ],
  [
    "Faut-il installer une application\u00a0?",
    "Non. Loyo s'ouvre dans le navigateur, sur téléphone comme sur ordinateur.",
  ],
  [
    "Suis-je engagé si je m'inscris\u00a0?",
    "Non. Le plan Découverte est gratuit jusqu'à 5 logements, sans carte bancaire. Le plan Agence se paie au mois : tu arrêtes quand tu veux.",
  ],
];

function Questions() {
  return (
    <div className="max-w-3xl divide-y divide-bordure border-y border-bordure">
      {FAQ.map(([q, r]) => (
        <details key={q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
            <span className="flex-1">{q}</span>
            <ChevronDown
              aria-hidden="true"
              className="size-5 shrink-0 text-texte-doux transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <p className="max-w-2xl pb-5 text-texte-doux">{r}</p>
        </details>
      ))}
    </div>
  );
}

/* ─── Dernier appel ────────────────────────────────────────────────────── */

function DernierAppel() {
  return (
    <section className="bg-profond text-sur-profond">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[15rem_1fr] lg:gap-12">
        <div aria-hidden="true" className="max-lg:hidden" />
        <div className="max-w-2xl">
          <h2 className="text-4xl leading-[1.05] sm:text-5xl">Essaie avec l&apos;agence d&apos;exemple.</h2>
          <p className="mt-5 text-lg text-profond-doux">
            Crée ton agence, puis charge Kaya Immo, une agence fictive de Cocody, en un clic. Tu verras ton mois comme
            il sera demain matin. Tu pourras tout supprimer ensuite.
          </p>
          <Link
            href="/inscription"
            className={`${boutonPousse} mt-8`}
          >
            Créer mon agence
          </Link>
          <p className="mt-4 text-sm text-profond-doux">
            Gratuit jusqu&apos;à {plans.gratuit.limiteBiens} logements, sans carte bancaire.
          </p>
        </div>
      </div>
    </section>
  );
}
