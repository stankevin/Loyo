import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { EnTete, Squelette, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { estUuid } from "@/lib/validation";
import { modifierProprietaire, supprimerProprietaire } from "../../../actions";
import { ChampsProprietaire } from "../../champs-proprietaire";

export const metadata: Metadata = { title: "Modifier le propriétaire" };

export default function PageModifierProprietaire({ params }: PageProps<"/tableau-de-bord/proprietaires/[id]/modifier">) {
  return (
    <Suspense fallback={<Squelette lignes={3} />}>
      <ModifierProprietaire params={params} />
    </Suspense>
  );
}

async function ModifierProprietaire({
  params,
}: {
  params: PageProps<"/tableau-de-bord/proprietaires/[id]/modifier">["params"];
}) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const { data: p } = await supabase
    .from("proprietaires")
    .select("id, nom_complet, telephone, email, pays")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();

  return (
    <>
      <EnTete titre="Modifier le propriétaire" sousTitre={p.nom_complet} />
      <div className={`${cls.carte} max-w-xl p-5`}>
        <Formulaire action={modifierProprietaire}>
          <input type="hidden" name="id" value={p.id} />
          <ChampsProprietaire p={p} />
          <div className="flex gap-2 pt-1">
            <BoutonEnvoi>Enregistrer</BoutonEnvoi>
            <Link href="/tableau-de-bord/proprietaires" className={cls.secondaire}>
              Annuler
            </Link>
          </div>
        </Formulaire>
      </div>
      <div className="mt-8 max-w-xl border-t border-bordure pt-6">
        <Formulaire action={supprimerProprietaire} className="space-y-3">
          <input type="hidden" name="id" value={p.id} />
          <BoutonEnvoi variante="danger" confirmation={`Supprimer ${p.nom_complet} ? Son lien de rapport ne fonctionnera plus.`}>
            Supprimer ce propriétaire
          </BoutonEnvoi>
        </Formulaire>
      </div>
    </>
  );
}
