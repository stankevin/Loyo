import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, EnTete, Squelette, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { estUuid } from "@/lib/validation";
import { modifierLocataire, supprimerLocataire } from "../../../actions";

export const metadata: Metadata = { title: "Modifier le locataire" };

export default function PageModifierLocataire({ params }: PageProps<"/tableau-de-bord/locataires/[id]/modifier">) {
  return (
    <Suspense fallback={<Squelette lignes={2} />}>
      <ModifierLocataire params={params} />
    </Suspense>
  );
}

async function ModifierLocataire({
  params,
}: {
  params: PageProps<"/tableau-de-bord/locataires/[id]/modifier">["params"];
}) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const { data: loc } = await supabase.from("locataires").select("id, nom_complet, telephone").eq("id", id).maybeSingle();
  if (!loc) notFound();

  return (
    <>
      <EnTete titre="Modifier le locataire" sousTitre={loc.nom_complet} />
      <div className={`${cls.carte} max-w-xl p-5`}>
        <Formulaire action={modifierLocataire}>
          <input type="hidden" name="id" value={loc.id} />
          <Champ libelle="Nom complet">
            <input name="nom_complet" required maxLength={120} defaultValue={loc.nom_complet} className={cls.champ} />
          </Champ>
          <Champ libelle="Téléphone WhatsApp">
            <input name="telephone" type="tel" inputMode="tel" required defaultValue={loc.telephone} className={cls.champ} />
          </Champ>
          <div className="flex gap-2 pt-1">
            <BoutonEnvoi>Enregistrer</BoutonEnvoi>
            <Link href="/tableau-de-bord/locataires" className={cls.secondaire}>
              Annuler
            </Link>
          </div>
        </Formulaire>
      </div>
      <div className="mt-8 max-w-xl border-t border-bordure pt-6">
        <Formulaire action={supprimerLocataire} className="space-y-3">
          <input type="hidden" name="id" value={loc.id} />
          <BoutonEnvoi variante="danger" confirmation={`Supprimer ${loc.nom_complet} ?`}>
            Supprimer ce locataire
          </BoutonEnvoi>
        </Formulaire>
      </div>
    </>
  );
}
