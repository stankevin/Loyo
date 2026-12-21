import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { SymboleLoyo } from "@/components/logo";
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
import { aujourdhui } from "@/lib/dates";
import { formaterMontant } from "@/lib/format";
import { origineDuSite } from "@/lib/origine";
import { supabaseConfigure } from "@/lib/supabase/config";
import { creerClientPublic } from "@/lib/supabase/public";
import { lienWhatsApp } from "@/lib/whatsapp";

// Page publique d'une agence : ses logements disponibles. Lue par la fonction
// annonces_publiques (0005), qui ne renvoie que des annonces publiées d'un bien sans bail en cours.
export const metadata: Metadata = {
  title: "Logements disponibles",
  description: "Logements à louer à Abidjan, avec photos, loyer, caution et avance.",
};

const boutonWhatsApp =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded bg-pousse px-5 text-base font-bold text-profond transition-colors hover:bg-sur-profond focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pousse";

export default function PageAnnoncesPubliques({ params }: PageProps<"/annonces/[page]">) {
  return (
    <div className="flex min-h-dvh flex-col bg-fond">
      <Suspense fallback={<div aria-busy="true" className="h-72 bg-profond" />}>
        <Annonces params={params} />
      </Suspense>
      <footer className="mt-auto border-t border-bordure">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-texte-doux sm:px-6">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 hover:text-texte">
            <SymboleLoyo className="h-5" />
            Page publiée avec Loyo
          </Link>
          <span>Les loyers sont en FCFA, par mois.</span>
        </div>
      </footer>
    </div>
  );
}

function PageIntrouvable() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <SymboleLoyo className="mx-auto h-10" />
      <h1 className="mt-4 text-2xl">Cette page d&apos;annonces n&apos;existe pas</h1>
      <p className="mt-2 text-texte-doux">Vérifie le lien reçu, ou demande-le à nouveau à l&apos;agence.</p>
    </main>
  );
}

async function Annonces({ params }: { params: PageProps<"/annonces/[page]">["params"] }) {
  await connection();
  const { page } = await params;
  if (!supabaseConfigure() || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page) || page.length < 4 || page.length > 70) {
    return <PageIntrouvable />;
  }
  const [{ data, error }, origine] = await Promise.all([
    creerClientPublic().rpc("annonces_publiques", { p_page: page }),
    origineDuSite(),
  ]);
  if (error || !data?.length) return <PageIntrouvable />;

  const agence = data[0].agence_nom;
  const telephone = data[0].agence_telephone;
  const logements = data.filter((l) => l.annonce_id);
  const jour = aujourdhui();
  const lienPage = `${origine}/annonces/${page}`;

  return (
    <>
      <header className="bg-profond text-sur-profond">
        <div className="mx-auto max-w-5xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12">
          <p className="text-sm font-semibold text-profond-doux">{agence}</p>
          <h1 className="mt-2 max-w-2xl text-[2.4rem] leading-[1.05] sm:text-5xl">
            {logements.length === 0
              ? "Aucun logement libre en ce moment"
              : `${logements.length} logement${logements.length > 1 ? "s" : ""} à louer`}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-profond-doux">
            {logements.length === 0
              ? "Écris-nous : on te prévient dès qu'un logement se libère."
              : "Loyer, caution, avance et photos. Pour visiter, écris-nous sur WhatsApp."}
          </p>
          {telephone ? (
            <a
              href={lienWhatsApp(telephone, `Bonjour ${agence}, je cherche un logement à louer. ${lienPage}`)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${boutonWhatsApp} mt-7`}
            >
              <MessageCircle aria-hidden="true" className="size-5" />
              Écrire à l&apos;agence
            </a>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {logements.length ? (
          <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
            {logements.map((l) => {
              const titre = titreAnnonce(l.type, l.quartier);
              const loyer = l.loyer ?? 0;
              const caution = l.caution_mois ?? 0;
              const avance = l.avance_mois ?? 0;
              const photos = l.photos ?? [];
              const equipements = (l.equipements ?? [])
                .map((e) => LIBELLES_EQUIPEMENT[e as Equipement])
                .filter(Boolean);
              const lienLogement = `${lienPage}#logement-${l.annonce_id}`;
              const libre = disponibilite(l.disponible_le, jour);
              return (
                <li key={l.annonce_id} id={`logement-${l.annonce_id}`} className="scroll-mt-6">
                  <article aria-labelledby={`titre-${l.annonce_id}`}>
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
                                priority={i === 0}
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
                      <h2 id={`titre-${l.annonce_id}`} className="text-2xl leading-tight">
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
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-texte-doux">Revenez bientôt, ou écrivez à l&apos;agence pour être prévenu.</p>
        )}
      </main>
    </>
  );
}
