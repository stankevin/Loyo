import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { SymboleLoyo } from "@/components/logo";
import { CarteAnnonce } from "@/components/annonce-carte";
import { aujourdhui } from "@/lib/dates";
import { origineDuSite } from "@/lib/origine";
import { supabaseConfigure } from "@/lib/supabase/config";
import { creerClientPublic } from "@/lib/supabase/public";
import { lienWhatsApp } from "@/lib/whatsapp";

// Page publique d'une agence : ses logements disponibles. Lue par la fonction
// annonces_publiques (0005), qui ne renvoie que des annonces publiées d'un bien sans bail en cours.
export const metadata: Metadata = {
  title: "Logements disponibles",
  description: "Logements à louer à Ouagadougou, avec photos, loyer, caution et avance.",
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
            {logements.map((l) => (
              <li key={l.annonce_id} id={`logement-${l.annonce_id}`} className="scroll-mt-6">
                <CarteAnnonce
                  annonce={l}
                  telephone={telephone}
                  lienLogement={`${lienPage}#logement-${l.annonce_id}`}
                  aujourdhui={jour}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-texte-doux">Revenez bientôt, ou écrivez à l&apos;agence pour être prévenu.</p>
        )}
      </main>
    </>
  );
}
