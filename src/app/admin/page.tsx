import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Activity, Banknote, BadgeCheck, CreditCard, ScrollText, UserPlus, Users } from "lucide-react";
import { lireJournal, lirePaiements, lireUtilisateurs, exigerAdmin } from "@/lib/admin";
import {
  LIBELLES_ACTION,
  derniereTrace,
  estPayant,
  etatAbonnement,
  formaterArgent,
  formaterJour,
  ilYa,
  joursEntre,
} from "@/lib/abonnement";
import { aujourdhui, maintenant as instant } from "@/lib/dates";
import { formaterMois } from "@/lib/format";
import { BadgeEtat, CaseChiffre, ICONE, Panneau, VidePanneau } from "./ui";

export const metadata: Metadata = { title: "Vue d'ensemble" };

const JOUR = 86_400_000;

export default async function VueEnsemble() {
  const { supabase } = await exigerAdmin();
  await connection();
  const [utilisateurs, paiements, journal] = await Promise.all([
    lireUtilisateurs(supabase),
    lirePaiements(supabase),
    lireJournal(supabase, { limite: 10 }),
  ]);
  const maintenant = instant();
  const jour = aujourdhui();
  const moisCourant = `${jour.slice(0, 7)}-01`;
  const dPrec = new Date(`${moisCourant}T00:00:00Z`);
  dPrec.setUTCMonth(dPrec.getUTCMonth() - 1);
  const moisPrecedent = dPrec.toISOString().slice(0, 10);

  const avecEtat = utilisateurs.map((u) => ({ ...u, etat: etatAbonnement(u, jour) }));

  // 1. Inscrits
  const inscrits30 = utilisateurs.filter((u) => maintenant - Date.parse(u.inscrit_le) <= 30 * JOUR).length;
  // 2. Actifs sur 7 jours (page ouverte ou connexion)
  const actifs7 = utilisateurs.filter((u) => {
    const t = derniereTrace(u);
    return t && maintenant - Date.parse(t) <= 7 * JOUR;
  }).length;
  const actifs30 = utilisateurs.filter((u) => {
    const t = derniereTrace(u);
    return t && maintenant - Date.parse(t) <= 30 * JOUR;
  }).length;
  // 3. Abonnés payants
  const payants = avecEtat.filter((u) => estPayant(u.etat)).length;
  const valides = paiements.filter((p) => p.statut === "valide");
  const activations30 = new Set(valides.filter((p) => maintenant - Date.parse(p.paye_le) <= 30 * JOUR).map((p) => p.user_id)).size;
  // 4. Encaissé (USD) ce mois-ci et le mois précédent
  const somme = (debut: string, fin: string | null, devise: string) =>
    valides
      .filter((p) => p.devise === devise && p.paye_le.slice(0, 10) >= debut && (!fin || p.paye_le.slice(0, 10) < fin))
      .reduce((s, p) => s + Number(p.montant), 0);
  const encaisseMois = somme(moisCourant, null, "USD");
  const encaissePrec = somme(moisPrecedent, moisCourant, "USD");
  const encaisseMoisXof = somme(moisCourant, null, "XOF");

  // Inscriptions des 30 derniers jours, jour par jour
  const barres = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.parse(`${jour}T00:00:00Z`) - (29 - i) * JOUR).toISOString().slice(0, 10);
    return { jour: d, n: utilisateurs.filter((u) => u.inscrit_le.slice(0, 10) === d).length };
  });

  // À traiter
  const essaisFinissants = avecEtat.filter((u) => u.etat === "essai" && u.fin && joursEntre(jour, u.fin) <= 3);
  const aRelancer = avecEtat.filter((u) => u.etat === "expire" && u.fin && joursEntre(u.fin, jour) <= 7);
  const aVerifier = paiements.filter((p) => p.statut === "a_verifier");

  // Activité récente
  const nomParId = new Map(utilisateurs.map((u) => [u.user_id, u.nom_agence]));
  const evenements = [
    ...utilisateurs.map((u) => ({ quand: u.inscrit_le, Icone: UserPlus, texte: `${u.nom_agence} s'est inscrite`, lien: `/admin/utilisateurs/${u.user_id}` })),
    ...paiements.map((p) => ({
      quand: p.paye_le,
      Icone: Banknote,
      texte: `Paiement de ${formaterArgent(Number(p.montant), p.devise)} par ${p.agence}`,
      lien: p.user_id ? `/admin/utilisateurs/${p.user_id}` : "/admin/paiements",
    })),
    ...journal.map((j) => ({
      quand: j.created_at,
      Icone: ScrollText,
      texte: `${LIBELLES_ACTION[j.action] ?? j.action} : ${(j.cible && nomParId.get(j.cible)) ?? "compte supprimé"}`,
      lien: j.cible ? `/admin/utilisateurs/${j.cible}` : "/admin/journal",
    })),
  ]
    .sort((a, b) => Date.parse(b.quand) - Date.parse(a.quand))
    .slice(0, 10);

  const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

  return (
    <>
      <h1 className="mb-5 text-[1.75rem] leading-tight sm:text-3xl">Vue d&apos;ensemble</h1>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-bordure bg-bordure lg:grid-cols-4">
        <CaseChiffre libelle="Inscrits" Icone={Users} valeur={String(utilisateurs.length)} detail={`+${inscrits30} sur 30 jours`} />
        <CaseChiffre libelle="Actifs (7 jours)" Icone={Activity} valeur={String(actifs7)} detail={`${actifs30} sur 30 jours`} />
        <CaseChiffre libelle="Abonnés payants" Icone={BadgeCheck} valeur={String(payants)} detail={`${pluriel(activations30, "paiement")} sur 30 jours`} />
        <CaseChiffre
          libelle="Encaissé ce mois-ci"
          Icone={CreditCard}
          valeur={formaterArgent(encaisseMois, "USD")}
          detail={
            <>
              {formaterArgent(encaissePrec, "USD")} en {formaterMois(moisPrecedent)}
              {encaisseMoisXof > 0 ? <span className="block">+ {formaterArgent(encaisseMoisXof, "XOF")} ce mois-ci</span> : null}
            </>
          }
        />
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Panneau titre="Inscriptions, 30 derniers jours" action={<span className="chiffres text-sm text-texte-doux">{inscrits30} au total</span>}>
          <div className="px-4 py-4">
            {inscrits30 === 0 ? (
              <p className="py-6 text-sm text-texte-doux">Aucune inscription sur les 30 derniers jours. Partage le lien de la page d&apos;accueil aux agences que tu démarches.</p>
            ) : (
              <Barres barres={barres} />
            )}
          </div>
        </Panneau>

        <Panneau titre="À traiter">
          {essaisFinissants.length + aRelancer.length + aVerifier.length === 0 ? (
            <VidePanneau>Rien à traiter : aucun essai ne finit dans 3 jours, aucun abonnement expiré à relancer, aucun paiement à vérifier.</VidePanneau>
          ) : (
            <ul className="divide-y divide-bordure">
              {essaisFinissants.map((u) => (
                <LigneATraiter key={`e${u.user_id}`} href={`/admin/utilisateurs/${u.user_id}`} nom={u.nom_agence} detail={`Essai fini le ${formaterJour(u.fin)}`}>
                  <BadgeEtat etat={u.etat} />
                </LigneATraiter>
              ))}
              {aRelancer.map((u) => (
                <LigneATraiter key={`r${u.user_id}`} href={`/admin/utilisateurs/${u.user_id}`} nom={u.nom_agence} detail={`Expiré le ${formaterJour(u.fin)}, à relancer`}>
                  <BadgeEtat etat={u.etat} />
                </LigneATraiter>
              ))}
              {aVerifier.map((p) => (
                <LigneATraiter key={`p${p.id}`} href="/admin/paiements" nom={p.agence} detail={`${formaterArgent(Number(p.montant), p.devise)}, réf. ${p.reference}`}>
                  <span className="rounded-[3px] bg-alerte-doux px-2 py-0.5 text-xs font-semibold text-alerte">À vérifier</span>
                </LigneATraiter>
              ))}
            </ul>
          )}
        </Panneau>
      </div>

      <Panneau titre="Activité récente" className="mt-6" action={<Link href="/admin/journal" className={`${"text-sm font-semibold text-accent underline decoration-accent/40 underline-offset-4"} inline-flex min-h-11 items-center`}>Journal</Link>}>
        {evenements.length === 0 ? (
          <VidePanneau>Pas encore d&apos;activité. Les inscriptions, les paiements et tes actions apparaîtront ici.</VidePanneau>
        ) : (
          <ol className="divide-y divide-bordure">
            {evenements.map((e, i) => (
              <li key={i}>
                <Link href={e.lien} className="flex min-h-12 items-center gap-3 px-4 py-2.5 text-sm hover:bg-surface-2">
                  <e.Icone {...ICONE} className="shrink-0 text-texte-doux" />
                  <span className="min-w-0 flex-1 truncate">{e.texte}</span>
                  <span className="shrink-0 text-xs text-texte-doux" title={e.quand}>
                    {ilYa(e.quand, maintenant)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </Panneau>
    </>
  );
}

function LigneATraiter({ href, nom, detail, children }: { href: string; nom: string; detail: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 hover:bg-surface-2">
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{nom}</span>
          <span className="block truncate text-xs text-texte-doux">{detail}</span>
        </span>
        {children}
      </Link>
    </li>
  );
}

/** Histogramme en SVG fait main : une barre par jour, le total en texte pour les lecteurs d'écran. */
function Barres({ barres }: { barres: { jour: string; n: number }[] }) {
  const max = Math.max(1, ...barres.map((b) => b.n));
  const L = 300;
  const H = 96;
  const pas = L / barres.length;
  return (
    <figure>
      <svg viewBox={`0 0 ${L} ${H + 14}`} className="h-36 w-full" role="img" aria-label={`Inscriptions par jour : ${barres.map((b) => `${formaterJour(b.jour)} ${b.n}`).join(", ")}`}>
        <line x1="0" x2={L} y1={H} y2={H} className="stroke-bordure-forte" strokeWidth="0.5" />
        {barres.map((b, i) => {
          const h = (b.n / max) * (H - 8);
          return (
            <g key={b.jour}>
              <title>{`${formaterJour(b.jour)} : ${b.n} inscription${b.n > 1 ? "s" : ""}`}</title>
              <rect x={i * pas + 1} y={H - h} width={pas - 2} height={Math.max(h, b.n ? 1 : 0)} rx="1" className="fill-accent" />
            </g>
          );
        })}
        <text x="0" y={H + 11} className="fill-texte-doux text-[7px]">
          {formaterJour(barres[0].jour)}
        </text>
        <text x={L} y={H + 11} textAnchor="end" className="fill-texte-doux text-[7px]">
          Aujourd&apos;hui
        </text>
      </svg>
      <figcaption className="sr-only">Maximum : {max} inscription(s) en un jour.</figcaption>
    </figure>
  );
}
