import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { EnTete, Squelette, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { estUuid } from "@/lib/validation";
import { modifierBien } from "../../../actions";
import { ChampsBien } from "../../champs-bien";

export const metadata: Metadata = { title: "Modifier le bien" };

export default function PageModifierBien({ params }: PageProps<"/tableau-de-bord/biens/[id]/modifier">) {
  return (
    <Suspense fallback={<Squelette lignes={3} />}>
      <ModifierBien params={params} />
    </Suspense>
  );
}

async function ModifierBien({ params }: { params: PageProps<"/tableau-de-bord/biens/[id]/modifier">["params"] }) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const [{ data: bien }, { data: proprios }] = await Promise.all([
    supabase.from("biens").select("id, nom, type, quartier, ville, adresse, proprietaire_id").eq("id", id).maybeSingle(),
    supabase.from("proprietaires").select("id, nom_complet").order("nom_complet"),
  ]);
  if (!bien) notFound();

  return (
    <>
      <EnTete titre="Modifier le bien" sousTitre={bien.nom} />
      <div className={`${cls.carte} max-w-xl p-5`}>
        <Formulaire action={modifierBien}>
          <input type="hidden" name="id" value={bien.id} />
          <ChampsBien bien={bien} proprietaires={proprios ?? []} />
          <div className="flex gap-2 pt-1">
            <BoutonEnvoi>Enregistrer</BoutonEnvoi>
            <Link href={`/tableau-de-bord/biens/${bien.id}`} className={cls.secondaire}>
              Annuler
            </Link>
          </div>
        </Formulaire>
      </div>
    </>
  );
}
