import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { cls } from "@/components/ui";
import {
  LIBELLES_EQUIPEMENT,
  disponibilite,
  messageInteresse,
  pieces,
  sommeEntree,
  titreAnnonce,
  urlPhoto,
  type Equipement,
} from "@/lib/annonces";
import { formaterMontant } from "@/lib/format";
import { lienWhatsApp } from "@/lib/whatsapp";

/** Ce que les deux pages publiques (une agence, toutes les agences) savent d'une annonce. */
export type AnnoncePublique = {
  annonce_id: string | null;
  type: string | null;
  quartier: string | null;
  loyer: number | null;
  caution_mois: number | null;
  avance_mois: number | null;
  chambres: number | null;
  douches: number | null;
  equipements: string[] | null;
  disponible_le: string | null;
  description: string | null;
  photos: string[] | null;
};

/** Une annonce publique : photos à faire défiler, loyer, somme à l'entrée, pièces, bouton WhatsApp. */
export function CarteAnnonce({
  annonce: l,
  telephone,
  lienLogement,
  aujourdhui,
  agence,
  prioritaire = false,
}: {
  annonce: AnnoncePublique;
  telephone: string | null;
  lienLogement: string;
  aujourdhui: string;
  /** Sur la page de toutes les agences : qui propose le logement. */
  agence?: { nom: string; href: string };
  /** Charge la première photo tout de suite (premières annonces de la page). */
  prioritaire?: boolean;
}) {
  const id = l.annonce_id ?? "";
  const titre = titreAnnonce(l.type, l.quartier);
  const loyer = l.loyer ?? 0;
  const caution = l.caution_mois ?? 0;
  const avance = l.avance_mois ?? 0;
  const photos = l.photos ?? [];
  const equipements = (l.equipements ?? []).map((e) => LIBELLES_EQUIPEMENT[e as Equipement]).filter(Boolean);
  const libre = disponibilite(l.disponible_le, aujourdhui);

  return (
    <article aria-labelledby={`titre-${id}`}>
      {photos.length ? (
        <div className="relative">
          <ul
            aria-label={`Photos, ${photos.length}`}
            className="flex snap-x snap-mandatory gap-2 overflow-x-auto rounded-lg [scrollbar-width:thin]"
          >
            {photos.map((chemin, i) => (
              <li key={chemin} className="w-[88%] shrink-0 snap-start only:w-full sm:w-[85%]">
                <Image
                  src={urlPhoto(chemin)}
                  alt={`${titre}, photo ${i + 1} sur ${photos.length}`}
                  width={800}
                  height={600}
                  sizes="(min-width: 768px) 30rem, 90vw"
                  priority={prioritaire && i === 0}
                  className="aspect-[4/3] w-full rounded-lg object-cover"
                />
              </li>
            ))}
          </ul>
          {photos.length > 1 ? (
            <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-profond/85 px-2 py-1 text-xs font-semibold text-sur-profond">
              {photos.length} photos, fais défiler
            </span>
          ) : null}
        </div>
      ) : (
        <div className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-bordure-forte bg-surface-2 text-sm text-texte-doux">
          Photos sur demande
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h2 id={`titre-${id}`} className="text-2xl leading-tight">
          {titre}
        </h2>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-[3px] px-2 py-0.5 text-xs font-semibold ring-1 ring-current/25 ring-inset ${
            libre === "Libre maintenant" ? "bg-succes-doux text-succes" : "bg-alerte-doux text-alerte"
          }`}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {libre}
        </span>
      </div>
      <p className="mt-1">
        <span className="chiffres text-3xl font-extrabold">{formaterMontant(loyer)}</span>
        <span className="text-texte-doux"> par mois</span>
      </p>
      {agence ? (
        <p className="mt-1 text-sm text-texte-doux">
          Proposé par{" "}
          <Link href={agence.href} className={cls.lien}>
            {agence.nom}
          </Link>
        </p>
      ) : null}

      <dl className="mt-4 divide-y divide-bordure border-y border-bordure text-sm">
        <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5">
          <dt className="text-texte-doux">Pièces</dt>
          <dd>{pieces(l.chambres ?? 0, l.douches ?? 0)}</dd>
        </div>
        <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5">
          <dt className="text-texte-doux">À l&apos;entrée</dt>
          <dd>
            <span className="chiffres font-bold">{formaterMontant(sommeEntree(loyer, caution, avance))}</span>
            <span className="block text-texte-doux">
              {caution} mois de caution, {avance} mois d&apos;avance
            </span>
          </dd>
        </div>
        {equipements.length ? (
          <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5">
            <dt className="text-texte-doux">Équipements</dt>
            <dd>{equipements.join(", ")}</dd>
          </div>
        ) : null}
      </dl>

      {l.description ? (
        <p className="mt-4 whitespace-pre-line text-texte-doux">{l.description}</p>
      ) : null}

      {telephone ? (
        <a
          href={lienWhatsApp(telephone, messageInteresse({ titre, loyer, lien: lienLogement }))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded bg-accent px-5 text-base font-semibold text-sur-accent transition-opacity hover:opacity-90 sm:w-auto"
        >
          <MessageCircle aria-hidden="true" className="size-5" />
          Demander une visite
        </a>
      ) : null}
    </article>
  );
}
