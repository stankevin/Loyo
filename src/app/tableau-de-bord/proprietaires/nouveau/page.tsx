import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Garde } from "@/components/garde";
import { EnTete, cls } from "@/components/ui";
import { ajouterProprietaire } from "../../actions";
import { ChampsProprietaire } from "../champs-proprietaire";

export const metadata: Metadata = { title: "Ajouter un propriétaire" };

export default function PageNouveauProprietaire({ searchParams }: PageProps<"/tableau-de-bord/proprietaires/nouveau">) {
  return (
    <Garde>
      <EnTete titre="Ajouter un propriétaire" />
      <div className={`${cls.carte} max-w-xl p-5`}>
        <Formulaire action={ajouterProprietaire}>
          <Suspense fallback={null}>
            <Retour searchParams={searchParams} />
          </Suspense>
          <ChampsProprietaire />
          <div className="flex gap-2 pt-1">
            <BoutonEnvoi>Ajouter</BoutonEnvoi>
            <Link href="/tableau-de-bord/proprietaires" className={cls.secondaire}>
              Annuler
            </Link>
          </div>
        </Formulaire>
      </div>
    </Garde>
  );
}

async function Retour({ searchParams }: { searchParams: PageProps<"/tableau-de-bord/proprietaires/nouveau">["searchParams"] }) {
  const sp = await searchParams;
  return <input type="hidden" name="retour" value={sp.retour === "bien" ? "bien" : ""} />;
}
