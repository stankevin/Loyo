import {
  CheckCircle2,
  CircleAlert,
  Mic,
  MessageCircle,
  Phone,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { BadgeStatut } from "@/components/ui";

// Aperçu du tableau « Ce mois-ci », avec les données de l'exemple Kaya Immo
// (celles que charge le bouton « Charger l'exemple » de l'espace agence).
// Purement illustratif : tout est masqué aux lecteurs d'écran, la légende décrit l'image.

type Ligne = {
  initiales: string;
  nom: string;
  detail: string;
  montant: string;
  statut: "en_retard" | "partielle" | "payee";
};

const LIGNES: Ligne[] = [
  { initiales: "AK", nom: "Adjoua Koné", detail: "Studio · Marcory · dû le 1er", montant: "75 000 F", statut: "en_retard" },
  { initiales: "SG", nom: "Serge Gnagne", detail: "Studio · Marcory · dû le 1er", montant: "80 000 F", statut: "en_retard" },
  { initiales: "IT", nom: "Ibrahim Touré", detail: "Appartement · Riviera · 100 000 F reçus", montant: "175 000 F", statut: "partielle" },
  { initiales: "FO", nom: "Fatou Ouattara", detail: "Duplex · Angré · payé le 1er", montant: "350 000 F", statut: "payee" },
];

const TEINTE: Record<Ligne["statut"], string> = {
  en_retard: "bg-danger-doux text-danger",
  partielle: "bg-alerte-doux text-alerte",
  payee: "bg-succes-doux text-succes",
};

export function ApercuProduit() {
  return (
    <figure className="relative mx-auto max-w-5xl">
      <div aria-hidden="true" className="relative select-none lg:pr-28">
        {/* Petite bulle flottante : le clic qui prépare la relance. */}
        <div className="absolute -left-6 top-24 z-10 hidden items-center gap-3 rounded-2xl border border-bordure bg-surface px-4 py-3 shadow-[0_12px_32px_-12px_rgb(7_61_48/0.25)] md:flex">
          <span className="grid size-9 place-items-center rounded-full bg-accent-doux text-accent">
            <MessageCircle className="size-[18px]" />
          </span>
          <span>
            <span className="block text-sm font-semibold">Relance prête</span>
            <span className="block text-xs text-texte-doux">Adjoua K. · WhatsApp · 1 clic</span>
          </span>
        </div>

        <TableauDuMois />

        {/* Le téléphone WhatsApp : chevauche le tableau sur grand écran. */}
        <div className="mx-auto mt-8 w-[17.5rem] lg:absolute lg:-bottom-20 lg:right-0 lg:mt-0">
          <TelephoneWhatsApp />
        </div>
      </div>
      <figcaption className="mt-6 text-center text-xs text-texte-doux lg:mt-28">
        Aperçu avec les données d&apos;exemple de Kaya Immo, une agence fictive.
      </figcaption>
    </figure>
  );
}

function TableauDuMois() {
  return (
    <div className="overflow-hidden rounded-3xl border border-bordure bg-surface text-left shadow-[0_30px_80px_-40px_rgb(7_61_48/0.35)]">
      <div className="flex items-center justify-between gap-3 border-b border-bordure px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent font-titre font-bold text-sur-accent">
            K
          </span>
          <div className="min-w-0">
            <p className="truncate font-titre font-semibold">Kaya Immo</p>
            <p className="truncate text-xs text-texte-doux">Décembre · Vue du matin</p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-succes-doux px-2.5 py-1 text-xs font-medium text-succes">
          <span className="size-1.5 rounded-full bg-current" />À jour à 8 h 10
        </span>
      </div>

      <div className="p-3 sm:p-5">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <Stat icone={<Wallet className="size-4" />} teinte="bg-surface-2 text-texte-doux" valeur="1 710 000 F" libelle="Attendu" />
          <Stat icone={<CheckCircle2 className="size-4" />} teinte="bg-succes-doux text-succes" valeur="1 480 000 F" libelle="Encaissé" />
          <Stat icone={<CircleAlert className="size-4" />} teinte="bg-danger-doux text-danger" valeur="155 000 F" libelle="En retard" />
          <Stat icone={<TrendingUp className="size-4" />} teinte="bg-alerte-doux text-alerte" valeur="87 %" libelle="Taux d'encaissement" />
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-texte-doux">Objectif du mois</span>
            <span className="chiffres font-semibold text-accent">87 %</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full w-[87%] rounded-full bg-accent" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5 text-xs font-medium">
          <span className="rounded-full bg-accent px-3 py-1.5 text-sur-accent">Tous · 7</span>
          <span className="rounded-full bg-surface-2 px-3 py-1.5 text-texte-doux">En retard · 2</span>
          <span className="rounded-full bg-surface-2 px-3 py-1.5 text-texte-doux">Partiels · 1</span>
          <span className="hidden rounded-full bg-surface-2 px-3 py-1.5 text-texte-doux sm:inline">Payés · 4</span>
        </div>
      </div>

      <ul className="divide-y divide-bordure border-t border-bordure lg:pr-40">
        {LIGNES.map((l) => (
          <li key={l.nom} className="flex items-center gap-3 px-3 py-3 sm:px-5">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold ${TEINTE[l.statut]}`}>
              {l.initiales}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{l.nom}</span>
              <span className="block truncate text-xs text-texte-doux">{l.detail}</span>
            </span>
            <span className="chiffres hidden text-sm font-semibold sm:block">{l.montant}</span>
            <BadgeStatut statut={l.statut} />
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full ${
                l.statut === "payee" ? "invisible" : "bg-accent-doux text-accent"
              }`}
            >
              <MessageCircle className="size-4" />
            </span>
          </li>
        ))}
      </ul>

      <p className="flex items-center gap-2 border-t border-bordure bg-accent-doux/60 px-4 py-2.5 text-xs font-medium text-accent sm:px-5">
        <ShieldCheck className="size-4" />
        Données de ton agence, isolées et protégées
      </p>
    </div>
  );
}

function Stat({ icone, teinte, valeur, libelle }: { icone: ReactNode; teinte: string; valeur: string; libelle: string }) {
  return (
    <div className="rounded-2xl border border-bordure bg-fond/60 p-3 sm:p-4">
      <span className={`grid size-8 place-items-center rounded-lg ${teinte}`}>{icone}</span>
      <p className="chiffres mt-3 font-titre text-lg font-bold sm:text-xl">{valeur}</p>
      <p className="mt-0.5 text-xs text-texte-doux">{libelle}</p>
    </div>
  );
}

function TelephoneWhatsApp() {
  return (
    <div className="rounded-[2.2rem] border border-bordure bg-surface p-2 shadow-[0_30px_60px_-30px_rgb(7_61_48/0.45)]">
      <div className="overflow-hidden rounded-[1.75rem] bg-surface-2">
        <div className="flex items-center gap-3 bg-profond px-4 pb-3 pt-4 text-sur-profond">
          <span className="grid size-9 place-items-center rounded-full bg-cta font-titre text-sm font-bold text-sur-cta">K</span>
          <span className="flex-1">
            <span className="block text-sm font-semibold">Kaya Immo</span>
            <span className="block text-[11px] text-profond-doux">en ligne</span>
          </span>
          <Phone className="size-4" />
        </div>
        <div className="space-y-2.5 px-3 py-4 text-[12.5px] leading-snug">
          <p className="max-w-[88%] rounded-2xl rounded-tl-md bg-surface p-3 text-texte">
            Bonjour Adjoua, votre loyer de décembre (75 000 FCFA) pour Studio Marcory 2 n&apos;est pas encore réglé.
            Merci de nous contacter. Kaya Immo
            <span className="mt-1 block text-right text-[10px] text-texte-doux">8 h 12</span>
          </p>
          <p className="ml-auto max-w-[80%] rounded-2xl rounded-tr-md bg-succes-doux p-3 text-texte">
            Bonjour, merci ! Je passe à l&apos;agence cet après-midi.
            <span className="mt-1 block text-right text-[10px] text-texte-doux">8 h 14</span>
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 pb-3">
          <span className="flex-1 rounded-full bg-surface px-3 py-2 text-[12px] text-texte-doux">Écrire un message…</span>
          <span className="grid size-8 place-items-center rounded-full bg-accent text-sur-accent">
            <Mic className="size-4" />
          </span>
        </div>
      </div>
    </div>
  );
}
