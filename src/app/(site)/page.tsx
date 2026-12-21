import Link from "next/link";
import { ApercuTelephone } from "@/components/apercu-telephone";
import { SymboleLoyo } from "@/components/logo";
import { BadgeStatut, cls } from "@/components/ui";
import { TableauTarifs } from "@/components/tarifs";
import { plans } from "@/config/site";

export default function Accueil() {
  return (
    <main>
      {/* ─── 1. Ouverture ─────────────────────────────────────────── */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-20">
        <div>
          <p className="text-sm font-medium text-accent">Pour les agences qui gèrent 30 à 200 logements</p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Chaque matin, tu sais qui n&apos;a pas payé son loyer.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-texte-doux">
            Loyo remplace le cahier et les appels de fin de mois. Tu vois les retards d&apos;un coup d&apos;œil, tu
            relances le locataire en un clic sur WhatsApp, et le propriétaire suit ses loyers depuis Paris ou
            Montréal, sans t&apos;appeler.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/inscription" className={`${cls.principal} px-5 text-base`}>
              Créer mon agence, c&apos;est gratuit
            </Link>
            <Link href="/tarifs" className={`${cls.secondaire} px-5 text-base`}>
              Voir les tarifs
            </Link>
          </div>
          <p className="mt-4 text-sm text-texte-doux">
            Gratuit jusqu&apos;à {plans.gratuit.limiteBiens} biens. Sans carte bancaire. Sans application à installer.
          </p>
        </div>
        <ApercuTelephone />
      </section>

      {/* ─── 2. Avant / après ─────────────────────────────────────── */}
      <section className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            La fin de mois, avant et après Loyo
          </h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-bordure bg-bordure md:grid-cols-2">
            <div className="bg-fond p-6 sm:p-8">
              <p className="text-sm font-medium text-texte-doux">Aujourd&apos;hui</p>
              <ol className="mt-4 space-y-4">
                {[
                  ["Le cahier", "Tu cherches qui a payé, page après page, entre les ratures."],
                  ["Les appels", "Tu appelles les locataires un par un. Certains ne décrochent pas."],
                  ["Excel", "Le soir, tu recopies tout pour faire les comptes."],
                  ["Les captures", "Tu envoies des photos d'écran aux propriétaires sur WhatsApp."],
                ].map(([titre, texte]) => (
                  <li key={titre} className="border-l-2 border-bordure-forte pl-4">
                    <p className="font-medium">{titre}</p>
                    <p className="text-sm text-texte-doux">{texte}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm font-medium text-danger">2 à 3 jours perdus chaque mois.</p>
            </div>
            <div className="bg-surface p-6 sm:p-8">
              <p className="text-sm font-medium text-accent">Avec Loyo</p>
              <ol className="mt-4 space-y-4">
                {[
                  ["Un tableau", "Les loyers du mois, triés : en retard d'abord, puis partiels, puis à venir."],
                  ["Un clic", "Le message de relance part sur WhatsApp, déjà écrit, avec le bon montant."],
                  ["Un encaissement", "Tu notes le paiement, même partiel, en espèces, Mobile Money ou virement."],
                  ["Un lien", "Le propriétaire ouvre son rapport quand il veut. Toujours à jour."],
                ].map(([titre, texte]) => (
                  <li key={titre} className="border-l-2 border-accent pl-4">
                    <p className="font-medium">{titre}</p>
                    <p className="text-sm text-texte-doux">{texte}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm font-medium text-succes">Les retards visibles en moins de 10 secondes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. Les trois fonctions, en situation ─────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">Trois moments de ton mois</h2>

        <div className="mt-12 space-y-16">
          {/* Situation 1 */}
          <article className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="chiffres text-sm font-medium text-texte-doux">Le 6 du mois, 8 h 10</p>
              <h3 className="mt-2 text-xl font-semibold">Tu ouvres Loyo en arrivant à l&apos;agence.</h3>
              <p className="mt-3 text-texte-doux">
                En haut, quatre chiffres : ce qui est attendu, ce qui est encaissé, ce qui est en retard, et ton taux
                d&apos;encaissement. Juste en dessous, les locataires en retard, en premier. Pas besoin de chercher.
              </p>
            </div>
            <div className={`${cls.carte} divide-y divide-bordure`}>
              {[
                ["Studio Marcory 2", "75 000", "en_retard"],
                ["Appartement B1", "75 000", "partielle"],
                ["Appartement A3", "180 000", "payee"],
              ].map(([bien, montant, statut]) => (
                <div key={bien} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-sm font-medium">{bien}</span>
                  <span className="flex items-center gap-3">
                    <span className="chiffres text-sm">{montant} FCFA</span>
                    <BadgeStatut statut={statut} />
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* Situation 2 */}
          <article className="grid items-center gap-8 md:grid-cols-2">
            <div className="md:order-2">
              <p className="chiffres text-sm font-medium text-texte-doux">Le 6 du mois, 8 h 12</p>
              <h3 className="mt-2 text-xl font-semibold">Tu relances Adjoua sans décrocher le téléphone.</h3>
              <p className="mt-3 text-texte-doux">
                Tu touches « Relancer » : WhatsApp s&apos;ouvre avec le message prêt, son prénom, le mois, le montant et
                le bien. Tu relis, tu envoies. Rien ne part tout seul.
              </p>
            </div>
            <div className="md:order-1">
              <div className={`${cls.carte} max-w-sm p-4`}>
                <p className="text-xs text-texte-doux">WhatsApp · Adjoua Koné</p>
                <p className="mt-3 rounded-lg rounded-tl-none bg-accent-doux p-3 text-sm leading-relaxed">
                  Bonjour Adjoua, votre loyer de décembre 2026 (75 000 FCFA) pour Studio Marcory 2 n&apos;est pas encore
                  réglé. Merci de nous contacter. Kaya Immo
                </p>
              </div>
            </div>
          </article>

          {/* Situation 3 */}
          <article className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="chiffres text-sm font-medium text-texte-doux">Le 6 du mois, 14 h</p>
              <h3 className="mt-2 text-xl font-semibold">Adjoua passe payer 75 000 FCFA en espèces.</h3>
              <p className="mt-3 text-texte-doux">
                Tu touches « Encaisser » : le montant restant est déjà rempli. Tu choisis espèces, Mobile Money ou
                virement. S&apos;il ne donne qu&apos;une partie, Loyo garde le reste dû et le statut passe à « Partiel ».
              </p>
            </div>
            <div className={`${cls.carte} p-4`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Studio Marcory 2</span>
                <BadgeStatut statut="payee" />
              </div>
              <p className="chiffres mt-2 text-sm text-texte-doux">75 000 FCFA reçus · Espèces · 6 déc.</p>
            </div>
          </article>
        </div>
      </section>

      {/* ─── 4. Le propriétaire de la diaspora ────────────────────── */}
      <section className="bg-accent-doux">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.1fr]">
          <div className={`${cls.carte} p-5`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-texte-doux">Rapport de Kaya Immo</p>
                <p className="mt-0.5 font-semibold">Aya Kouassi</p>
                <p className="text-xs text-texte-doux">Décembre 2026</p>
              </div>
              <SymboleLoyo className="size-6" />
            </div>
            <ul className="mt-4 divide-y divide-bordure border-t border-bordure">
              {[
                ["Villa Les Flamboyants", "Cocody", "payee"],
                ["Appartement A3", "Riviera", "payee"],
                ["Appartement B1", "Riviera", "partielle"],
              ].map(([bien, quartier, statut]) => (
                <li key={bien} className="flex items-center justify-between py-2.5">
                  <span>
                    <span className="block text-sm font-medium">{bien}</span>
                    <span className="block text-xs text-texte-doux">{quartier}</span>
                  </span>
                  <BadgeStatut statut={statut} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Le propriétaire à Paris voit ses loyers sans t&apos;appeler.
            </h2>
            <p className="mt-4 text-texte-doux">
              Beaucoup de tes propriétaires vivent à l&apos;étranger. Avec Loyo, chacun reçoit un lien secret, sur
              WhatsApp. Il l&apos;ouvre sur son téléphone, sans créer de compte, et voit seulement ses biens et le
              statut des loyers du mois.
            </p>
            <p className="mt-3 text-texte-doux">
              Un lien partagé par erreur ? Tu le régénères : l&apos;ancien cesse de fonctionner tout de suite.
            </p>
          </div>
        </div>
      </section>

      {/* ─── 5. Tarifs ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="titre-tarifs">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="titre-tarifs" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Un prix simple, selon ton nombre de biens
          </h2>
          <Link href="/tarifs" className={cls.lien}>
            Tous les détails
          </Link>
        </div>
        <TableauTarifs />
      </section>

      {/* ─── 6. Questions ─────────────────────────────────────────── */}
      <section className="border-t border-bordure bg-surface">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Questions honnêtes</h2>
          <div className="mt-8 divide-y divide-bordure border-y border-bordure">
            {FAQ.map(([q, r]) => (
              <details key={q} className="group py-1">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {q}
                  <span aria-hidden="true" className="text-texte-doux transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-4 text-texte-doux">{r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 7. Dernier appel ─────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Essaie avec l&apos;exemple Kaya Immo.</h2>
        <p className="mx-auto mt-3 max-w-lg text-texte-doux">
          Crée ton compte, charge une agence fictive de Cocody en un clic, et vois ton mois comme il sera.
        </p>
        <Link href="/inscription" className={`${cls.principal} mt-6 px-5 text-base`}>
          Créer mon agence
        </Link>
      </section>
    </main>
  );
}

const FAQ: [string, string][] = [
  [
    "Où sont mes données ?",
    "Dans une base de données hébergée par Supabase, en Europe (Paris). Chaque agence ne voit que ses propres données : la séparation est vérifiée par la base elle-même, pas seulement par l'application.",
  ],
  [
    "Une autre agence peut-elle voir mes locataires ?",
    "Non. Un compte correspond à une agence. Chaque ligne enregistrée porte l'identifiant de ton agence, et la base refuse toute lecture ou modification venant d'un autre compte.",
  ],
  [
    "Est-ce que Loyo envoie des messages à ma place ?",
    "Non. Le bouton « Relancer » ouvre WhatsApp avec le message prêt. C'est toi qui l'envoies, depuis ton numéro, quand tu le décides.",
  ],
  [
    "Mes locataires peuvent-ils payer en ligne ?",
    "Pas encore. Loyo sert à suivre les loyers : tu notes les paiements reçus en espèces, Mobile Money ou virement.",
  ],
  [
    "Je dois installer une application ?",
    "Non. Loyo s'ouvre dans le navigateur de ton téléphone ou de ton ordinateur.",
  ],
  [
    "Je m'engage pour combien de temps ?",
    "Pour rien du tout. Le plan Découverte est gratuit. Le plan Agence se paie au mois, sans engagement : tu arrêtes quand tu veux.",
  ],
];
