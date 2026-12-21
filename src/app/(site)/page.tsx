import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  CircleCheck,
  CircleHelp,
  CircleX,
  FileSpreadsheet,
  Link2,
  Lock,
  MessageCircle,
  NotebookPen,
  PhoneCall,
  RefreshCw,
  Send,
  Wallet,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { ApercuProduit } from "@/components/accueil/apercu-produit";
import { TableauTarifs } from "@/components/tarifs";
import { BadgeStatut, cls } from "@/components/ui";
import { plans } from "@/config/site";
import photoLagune from "@/assets/photos/abidjan-lagune.webp";
import photoTaxis from "@/assets/photos/abidjan-taxis.webp";

export default function Accueil() {
  return (
    <main className="overflow-x-clip">
      <Ouverture />
      <AvantApres />
      <TroisMoments />
      <Abidjan />
      <Proprietaire />
      <Tarifs />
      <Questions />
      <DernierAppel />
    </main>
  );
}

/* ─── 1. Ouverture + aperçu du produit ─────────────────────────────────── */

function Ouverture() {
  return (
    <section className="px-4 pb-20 pt-12 sm:px-6 sm:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-bordure bg-surface px-3.5 py-1.5 text-xs font-semibold text-accent sm:text-sm">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-cta" />
          Pour les agences qui gèrent 30 à 200 logements
        </p>
        <h1 className="mt-6 text-[2.5rem] font-bold leading-[1.05] sm:text-6xl">
          Chaque matin, tu sais qui n&apos;a pas payé son loyer.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-texte-doux sm:text-xl">
          Loyo remplace le cahier, les fichiers Excel et les appels de fin de mois. Tu ouvres ton tableau, tu vois les
          retards, tu relances sur WhatsApp en un clic.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/inscription" className={`${cls.cta} shadow-[0_12px_28px_-12px_rgb(240_169_59/0.8)]`}>
            Créer mon agence, c&apos;est gratuit
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <Link href="/tarifs" className={`${cls.secondaire} min-h-12 px-6 text-base`}>
            Voir les tarifs
          </Link>
        </div>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-sm text-texte-doux">
          {[
            `Gratuit jusqu'à ${plans.gratuit.limiteBiens} logements`,
            "Sans carte bancaire",
            "Sans application à installer",
          ].map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <Check aria-hidden="true" className="size-4 text-accent" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-16 sm:mt-20">
        <ApercuProduit />
      </div>
    </section>
  );
}

/* ─── 2. Avant / après ─────────────────────────────────────────────────── */

const AVANT = [
  { icone: NotebookPen, titre: "Le cahier", texte: "Des pages raturées, des montants retrouvés de mémoire." },
  { icone: PhoneCall, titre: "Les appels de fin de mois", texte: "Des heures à courir après chaque locataire." },
  { icone: FileSpreadsheet, titre: "Les fichiers Excel", texte: "Des versions partout, jamais la bonne." },
  { icone: Camera, titre: "Les captures d'écran", texte: "Des preuves de paiement perdues dans WhatsApp." },
];

const APRES = [
  { titre: "Le tableau trié", texte: "En retard, partiels et payés, visibles en un coup d'œil." },
  { titre: "La relance en un clic", texte: "Un message WhatsApp prêt à partir, sans écrire à la main." },
  { titre: "Le paiement noté", texte: "Espèces, Mobile Money ou virement : noté le jour même, même partiel." },
  { titre: "Le lien du propriétaire", texte: "Il suit ses loyers seul, sans te rappeler." },
];

function AvantApres() {
  return (
    <section className="px-4 pb-20 pt-4 sm:px-6 sm:pb-28">
      <EnTeteSection surtitre="Avant · Après" titre="La fin de mois, avant et après Loyo" />
      <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-2 md:gap-5">
        <div className="rounded-3xl border border-bordure bg-surface-2 p-6 sm:p-8">
          <p className="flex items-center gap-2 font-titre text-lg font-semibold text-texte-doux">
            <CircleX aria-hidden="true" className="size-5 text-danger" />
            Comme avant
          </p>
          <ul className="mt-6 space-y-5">
            {AVANT.map(({ icone: Icone, titre, texte }) => (
              <li key={titre} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-bordure bg-surface text-texte-doux">
                  <Icone aria-hidden="true" className="size-[18px]" />
                </span>
                <span>
                  <span className="block font-semibold">{titre}</span>
                  <span className="block text-sm text-texte-doux">{texte}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-7 border-t border-bordure pt-5 font-semibold text-danger">2 à 3 jours perdus chaque mois</p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-profond p-6 text-sur-profond sm:p-8">
          <span aria-hidden="true" className="absolute -right-16 -top-16 size-56 rounded-full bg-accent/25" />
          <p className="relative flex items-center gap-2 font-titre text-lg font-semibold">
            <CircleCheck aria-hidden="true" className="size-5 text-cta" />
            Avec Loyo
          </p>
          <ol className="relative mt-6 space-y-5">
            {APRES.map(({ titre, texte }, i) => (
              <li key={titre} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cta font-titre font-bold text-sur-cta">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold">{titre}</span>
                  <span className="block text-sm text-profond-doux">{texte}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="relative mt-7 flex items-center gap-2 border-t border-sur-profond/15 pt-5 font-semibold text-cta">
            <Zap aria-hidden="true" className="size-5" />
            Les retards visibles en moins de 10 secondes.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─── 3. Trois moments du mois (une frise, pas des cartes de « fonctions ») ─ */

function TroisMoments() {
  return (
    <section className="border-y border-bordure bg-surface px-4 py-20 sm:px-6 sm:py-28">
      <EnTeteSection
        surtitre="Ta journée"
        titre="Trois moments de ton mois"
        texte="Pas de logiciel compliqué. Juste les bons gestes, au bon moment."
      />
      <ol className="relative mx-auto mt-14 grid max-w-5xl gap-4 md:grid-cols-3 md:gap-5">
        {/* La ligne du temps qui relie les trois moments. */}
        <span aria-hidden="true" className="absolute left-8 right-8 top-[2.15rem] hidden h-px bg-bordure-forte md:block" />
        <Moment
          heure="8 h 10"
          signe={<Pastille ton="danger">2 retards</Pastille>}
          titre="Tu ouvres ton tableau"
          texte="Kaya Immo, décembre : 155 000 F en retard. Tu sais exactement qui relancer, sans chercher dans tes cahiers."
        >
          <div className="flex items-center justify-between rounded-xl border border-bordure bg-fond px-3.5 py-2.5 text-sm">
            <span className="font-medium">Adjoua Koné</span>
            <span className="chiffres font-semibold text-danger">75 000 F</span>
          </div>
        </Moment>
        <Moment
          heure="8 h 12"
          signe={<MessageCircle aria-hidden="true" className="size-5 text-accent" />}
          titre="Tu relances sur WhatsApp"
          texte="Un clic : WhatsApp s'ouvre avec le message prêt, son prénom, le mois et le montant. Tu relis, tu envoies."
        >
          <div className="flex items-center gap-2 rounded-xl bg-accent-doux px-3.5 py-2.5 text-sm font-medium text-accent">
            <Send aria-hidden="true" className="size-4" />
            Message prêt · Adjoua K.
          </div>
        </Moment>
        <Moment
          heure="14 h 00"
          signe={<Pastille ton="succes">Payé</Pastille>}
          titre="Tu notes le paiement"
          texte="Espèces reçues à l'agence : tu notes le montant, Loyo met à jour le statut et le taux du mois."
        >
          <div className="flex items-center justify-between rounded-xl border border-bordure bg-fond px-3.5 py-2.5 text-sm">
            <span className="inline-flex items-center gap-2 font-medium">
              <Wallet aria-hidden="true" className="size-4 text-accent" />
              Espèces · Décembre
            </span>
            <span className="chiffres font-semibold text-succes">75 000 F</span>
          </div>
        </Moment>
      </ol>
    </section>
  );
}

function Moment({
  heure,
  signe,
  titre,
  texte,
  children,
}: {
  heure: string;
  signe: ReactNode;
  titre: string;
  texte: string;
  children: ReactNode;
}) {
  return (
    <li className="relative flex flex-col rounded-3xl border border-bordure bg-surface p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="chiffres relative bg-surface pr-3 font-titre text-2xl font-bold text-accent">{heure}</span>
        <span className="relative bg-surface pl-3">{signe}</span>
      </div>
      <h3 className="mt-5 text-lg font-semibold">{titre}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-texte-doux">{texte}</p>
      <div className="mt-5">{children}</div>
    </li>
  );
}

function Pastille({ ton, children }: { ton: "danger" | "succes"; children: ReactNode }) {
  const c = ton === "danger" ? "bg-danger-doux text-danger" : "bg-succes-doux text-succes";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${c}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

/* ─── 4. Pensé pour Abidjan (photos réelles d'Abidjan, Unsplash) ────────── */

function Abidjan() {
  return (
    <section className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <p className={cls.surtitre}>Fait pour Abidjan</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-[2.6rem] sm:leading-[1.1]">
            Pensé pour la façon dont tes loyers se paient vraiment.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-texte-doux">
            Des locataires à Marcory, Cocody ou Yopougon. Des propriétaires à Paris ou Montréal. Des paiements en
            espèces au comptoir. Loyo part de là.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              ["Montants en FCFA", "Lisibles, alignés en colonnes."],
              ["Numéros +225", "Tape 07 00 00 00 00, Loyo comprend."],
              ["Espèces, Mobile Money, virement", "Et les paiements partiels."],
              ["WhatsApp d'abord", "Le canal que tes locataires lisent."],
            ].map(([titre, texte]) => (
              <li key={titre} className="rounded-2xl border border-bordure bg-surface p-4">
                <span className="block font-semibold">{titre}</span>
                <span className="mt-0.5 block text-sm text-texte-doux">{texte}</span>
              </li>
            ))}
          </ul>
        </div>

        <figure>
          <div className="relative">
            <Image
              src={photoLagune}
              alt="Abidjan vu d'en haut : le boulevard au bord de la lagune Ébrié, les tours du Plateau et la cathédrale Saint-Paul."
              placeholder="blur"
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] w-full rounded-3xl object-cover object-[50%_75%] sm:aspect-[16/11]"
            />
            <Image
              src={photoTaxis}
              alt="Des taxis orange d'Abidjan dans la circulation."
              placeholder="blur"
              sizes="(min-width: 640px) 260px, 45vw"
              className="absolute -bottom-8 -left-3 aspect-[4/3] w-[45%] rounded-2xl border-4 border-fond object-cover shadow-[0_20px_40px_-20px_rgb(7_61_48/0.5)] sm:-left-8 sm:w-[48%]"
            />
          </div>
          <figcaption className="mt-12 text-right text-xs text-texte-doux">
            Abidjan. Photos : djebi abraham philippe et Yanick Folly, sur Unsplash.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ─── 5. Le propriétaire de la diaspora ────────────────────────────────── */

function Proprietaire() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto grid max-w-6xl items-center gap-10 rounded-[2rem] border border-bordure bg-surface p-6 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-doux px-3 py-1.5 text-sm font-semibold text-accent">
            <Link2 aria-hidden="true" className="size-4" />
            Lien secret WhatsApp
          </p>
          <h2 className="mt-5 text-3xl font-bold sm:text-[2.6rem] sm:leading-[1.1]">
            Le propriétaire à Paris voit ses loyers sans t&apos;appeler.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-texte-doux">
            Tu lui envoies un lien privé sur WhatsApp. Il ouvre la page et voit ce qui est encaissé, ce qui est en
            attente, ce qui est en retard. Sans créer de compte, sans mot de passe.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              "Aucun compte à créer pour le propriétaire",
              "Il ne voit que ses logements, rien d'autre",
              "Une page qui s'imprime proprement",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-succes-doux text-succes">
                  <Check aria-hidden="true" className="size-3.5" />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-7 flex gap-3 rounded-2xl bg-alerte-doux p-4 text-sm font-medium text-alerte">
            <RefreshCw aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Si le lien est partagé par erreur, tu le régénères : l&apos;ancien cesse aussitôt de fonctionner.
          </p>
        </div>

        <figure className="rounded-3xl bg-accent-doux/70 px-4 py-10 sm:px-10">
          <div
            aria-hidden="true"
            className="mx-auto max-w-[19rem] select-none rounded-[2rem] border border-bordure bg-surface p-2 shadow-[0_30px_60px_-30px_rgb(7_61_48/0.45)]"
          >
            <div className="rounded-[1.6rem] border border-bordure p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Rapport · Kaya Immo</p>
                  <p className="mt-0.5 font-titre text-lg font-semibold">Aya Kouassi</p>
                </div>
                <Lock className="size-5 text-texte-doux" />
              </div>
              <div className="mt-4 rounded-2xl bg-profond p-4 text-sur-profond">
                <p className="text-xs text-profond-doux">Encaissé en décembre</p>
                <p className="chiffres mt-1 font-titre text-[1.75rem] font-bold">730 000 F</p>
                <p className="chiffres text-xs text-profond-doux">sur 805 000 F attendus</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sur-profond/15">
                  <div className="h-full w-[91%] rounded-full bg-cta" />
                </div>
              </div>
              <ul className="mt-3 space-y-2">
                {[
                  ["Villa Les Flamboyants", "Cocody · 450 000 F", "payee"],
                  ["Appartement A3", "Riviera · 180 000 F", "payee"],
                  ["Appartement B1", "Riviera · reste 75 000 F", "partielle"],
                ].map(([bien, detail, statut]) => (
                  <li key={bien} className="flex items-center justify-between gap-2 rounded-xl border border-bordure px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold">{bien}</span>
                      <span className="chiffres block truncate text-[11px] text-texte-doux">{detail}</span>
                    </span>
                    <BadgeStatut statut={statut} />
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-texte-doux">
                <Link2 className="size-3.5" />
                Aucun compte à créer. Ce lien est ta clé.
              </p>
            </div>
          </div>
          <figcaption className="mt-5 text-center text-xs text-texte-doux">
            Le rapport tel que le voit le propriétaire (données d&apos;exemple).
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ─── 6. Tarifs ────────────────────────────────────────────────────────── */

function Tarifs() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28" aria-labelledby="titre-tarifs">
      <EnTeteSection
        id="titre-tarifs"
        surtitre="Tarifs"
        titre="Un prix clair, selon tes logements"
        texte="Commence gratuitement. Tu paies seulement quand ton agence grandit."
      />
      <div className="mx-auto max-w-5xl">
        <TableauTarifs />
        <p className="mt-8 text-center text-sm text-texte-doux">
          <Link href="/tarifs" className={cls.lien}>
            Tous les détails
          </Link>{" "}
          · sans engagement, tu arrêtes quand tu veux
        </p>
      </div>
    </section>
  );
}

/* ─── 7. Questions ─────────────────────────────────────────────────────── */

const FAQ: [string, string][] = [
  [
    "Où sont stockées mes données ?",
    "Dans une base de données hébergée par Supabase, en Europe (Paris). Les échanges avec Loyo sont chiffrés.",
  ],
  [
    "Les données de mon agence sont-elles isolées ?",
    "Oui. Chaque agence a son espace séparé, et c'est la base de données elle-même qui refuse toute lecture venant d'un autre compte : personne d'autre ne voit tes locataires, tes montants ni tes propriétaires.",
  ],
  [
    "Loyo envoie-t-il des messages tout seul ?",
    "Non. Le bouton « Relancer » ouvre WhatsApp avec le message prêt. C'est toi qui l'envoies, depuis ton numéro, quand tu le décides.",
  ],
  [
    "Mes locataires peuvent-ils payer en ligne ?",
    "Pas encore. Loyo sert à suivre les loyers : tu notes les paiements reçus en espèces, Mobile Money ou virement, même partiels.",
  ],
  ["Faut-il installer une application ?", "Non. Loyo s'ouvre dans le navigateur, sur téléphone comme sur ordinateur."],
  [
    "Suis-je engagé si je m'inscris ?",
    "Non. Le plan Découverte est gratuit jusqu'à 5 logements, sans carte bancaire. Le plan Agence se paie au mois : tu arrêtes quand tu veux.",
  ],
];

function Questions() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
      <EnTeteSection surtitre="FAQ" titre="Questions honnêtes" />
      <div className="mx-auto mt-10 max-w-3xl space-y-3">
        {FAQ.map(([q, r]) => (
          <details
            key={q}
            className="group rounded-2xl border border-bordure bg-surface transition-colors open:border-bordure-forte"
          >
            <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-5 font-semibold [&::-webkit-details-marker]:hidden">
              <CircleHelp aria-hidden="true" className="size-5 shrink-0 text-accent" />
              <span className="flex-1">{q}</span>
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-texte-doux transition-transform group-open:rotate-180"
              />
            </summary>
            <p className="px-5 pb-5 pl-[3.25rem] leading-relaxed text-texte-doux">{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ─── 8. Dernier appel ─────────────────────────────────────────────────── */

function DernierAppel() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-profond px-6 py-16 text-center text-sur-profond sm:py-20">
        <span aria-hidden="true" className="absolute -left-10 -top-24 size-72 rounded-full bg-accent/20" />
        <span aria-hidden="true" className="absolute -bottom-28 right-10 size-80 rounded-full bg-accent/15" />
        <div className="relative">
          <h2 className="text-3xl font-bold sm:text-5xl">Essaie avec l&apos;exemple Kaya Immo.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-profond-doux">
            Crée ton agence, charge une agence d&apos;exemple de Cocody en un clic, et vois ton mois comme il sera
            demain matin.
          </p>
          <Link href="/inscription" className={`${cls.cta} mt-8`}>
            Créer mon agence
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <p className="mt-4 text-sm text-profond-doux">
            Gratuit jusqu&apos;à {plans.gratuit.limiteBiens} logements · Sans carte bancaire
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─── Commun ───────────────────────────────────────────────────────────── */

function EnTeteSection({ surtitre, titre, texte, id }: { surtitre: string; titre: string; texte?: string; id?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={cls.surtitre}>{surtitre}</p>
      <h2 id={id} className="mt-3 text-3xl font-bold sm:text-[2.6rem] sm:leading-[1.1]">
        {titre}
      </h2>
      {texte ? <p className="mt-4 text-lg text-texte-doux">{texte}</p> : null}
    </div>
  );
}
