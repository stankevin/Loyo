import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ChevronLeft, MessageCircle } from "lucide-react";
import { cls } from "@/components/ui";
import { exigerAdmin, lireJournal, lirePaiements, lireUtilisateur } from "@/lib/admin";
import {
  LIBELLES_ACTION,
  LIBELLES_PLAN,
  derniereTrace,
  etatAbonnement,
  formaterArgent,
  formaterJour,
  formaterMoment,
  ilYa,
  joursEntre,
} from "@/lib/abonnement";
import { aujourdhui, maintenant as instant } from "@/lib/dates";
import { formaterTelephone } from "@/lib/format";
import { estUuid } from "@/lib/validation";
import { lienWhatsApp } from "@/lib/whatsapp";
import { ActionsAbonnement } from "../../actions-client";
import { BadgeEtat, BadgePaiement, DetailsJournal, ICONE, Panneau, VidePanneau } from "../../ui";

export const metadata: Metadata = { title: "Fiche client" };

export default async function FicheClient({ params }: PageProps<"/admin/utilisateurs/[id]">) {
  const { supabase } = await exigerAdmin();
  await connection();
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const [u, paiements, journal] = await Promise.all([
    lireUtilisateur(supabase, id),
    lirePaiements(supabase, id),
    lireJournal(supabase, { cible: id, limite: 50 }),
  ]);
  if (!u) notFound();

  const jour = aujourdhui();
  const maintenant = instant();
  const etat = etatAbonnement(u, jour);
  const reste = u.fin ? joursEntre(jour, u.fin) : null;
  const totalUsd = paiements.filter((p) => p.statut === "valide" && p.devise === "USD").reduce((s, p) => s + Number(p.montant), 0);

  return (
    <>
      <Link href="/admin/utilisateurs" className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded px-2 text-sm font-semibold text-texte-doux hover:text-texte">
        <ChevronLeft {...ICONE} />
        Utilisateurs
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[1.75rem] leading-tight sm:text-3xl">{u.nom_agence}</h1>
            <BadgeEtat etat={etat} />
            {u.est_admin ? <span className="rounded-[3px] bg-profond px-1.5 py-0.5 text-[11px] font-bold text-sur-profond">Admin</span> : null}
          </div>
          <p className="mt-1 break-all text-sm text-texte-doux">{u.email}</p>
        </div>
        {u.telephone ? (
          <a
            href={lienWhatsApp(u.telephone, `Bonjour ${u.nom_agence}, ici l'équipe Loyo.`)}
            target="_blank"
            rel="noopener noreferrer"
            className={cls.secondaire}
          >
            <MessageCircle {...ICONE} />
            Écrire sur WhatsApp
          </a>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panneau titre="Identité">
          <Details
            lignes={[
              ["Agence", u.nom_agence],
              ["E-mail", u.email],
              ["Téléphone", u.telephone ? formaterTelephone(u.telephone) : "Pas encore renseigné"],
              ["Inscription", formaterJour(u.inscrit_le)],
              ["Dernière connexion", u.derniere_connexion ? `${formaterMoment(u.derniere_connexion)} (${ilYa(u.derniere_connexion, maintenant).toLowerCase()})` : "Jamais"],
              ["Dernière activité", ilYa(derniereTrace(u), maintenant)],
            ]}
          />
        </Panneau>

        <Panneau titre="Abonnement">
          <Details
            lignes={[
              ["Plan", LIBELLES_PLAN[u.plan] ?? u.plan],
              ["État", <BadgeEtat key="e" etat={etat} />],
              ["Début", formaterJour(u.debut)],
              [
                u.statut === "essai" ? "Fin de l'essai" : "Fin de période",
                u.fin ? `${formaterJour(u.fin)}${reste !== null ? (reste >= 0 ? `, dans ${reste} j` : `, il y a ${-reste} j`) : ""}` : "—",
              ],
              ["Total payé", formaterArgent(totalUsd, "USD")],
            ]}
          />
          <div className="border-t border-bordure px-4 py-4">
            <ActionsAbonnement cible={u.user_id} agence={u.nom_agence} plan={u.plan} fin={u.fin} />
          </div>
        </Panneau>
      </div>

      <Panneau titre="Usage de Loyo" className="mt-6">
        <dl className="grid grid-cols-2 gap-px bg-bordure sm:grid-cols-4">
          {[
            ["Biens", u.nb_biens],
            ["Baux en cours", u.nb_baux_actifs],
            ["Locataires", u.nb_locataires],
            ["Annonces en ligne", u.nb_annonces_en_ligne],
          ].map(([libelle, n]) => (
            <div key={libelle} className="bg-surface px-4 py-3">
              <dt className="text-xs text-texte-doux">{libelle}</dt>
              <dd className="chiffres text-xl font-extrabold">{n}</dd>
            </div>
          ))}
        </dl>
      </Panneau>

      <Panneau titre="Paiements" className="mt-6">
        {paiements.length === 0 ? (
          <VidePanneau>Aucun paiement enregistré. « Activer 30 jours » en enregistre un avec sa référence.</VidePanneau>
        ) : (
          <ul className="divide-y divide-bordure">
            {paiements.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm">
                <span className="min-w-0">
                  <span className="chiffres block font-semibold">{formaterArgent(Number(p.montant), p.devise)}</span>
                  <span className="block text-xs text-texte-doux">
                    {formaterJour(p.paye_le)}, {p.fournisseur}, réf. <span className="chiffres">{p.reference}</span>, {p.jours} jours
                  </span>
                </span>
                <BadgePaiement statut={p.statut} />
              </li>
            ))}
          </ul>
        )}
      </Panneau>

      <Panneau titre="Journal des actions admin" className="mt-6">
        {journal.length === 0 ? (
          <VidePanneau>Aucune action admin sur ce compte pour l&apos;instant.</VidePanneau>
        ) : (
          <ol className="divide-y divide-bordure">
            {journal.map((j) => (
              <li key={j.id} className="px-4 py-3 text-sm">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-semibold">{LIBELLES_ACTION[j.action] ?? j.action}</span>
                  <span className="chiffres text-xs text-texte-doux">{formaterMoment(j.created_at)}</span>
                </span>
                <DetailsJournal details={j.details} />
              </li>
            ))}
          </ol>
        )}
      </Panneau>
    </>
  );
}

function Details({ lignes }: { lignes: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-bordure text-sm">
      {lignes.map(([dt, dd]) => (
        <div key={dt} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
          <dt className="text-texte-doux">{dt}</dt>
          <dd className="min-w-0 break-words">{dd}</dd>
        </div>
      ))}
    </dl>
  );
}
