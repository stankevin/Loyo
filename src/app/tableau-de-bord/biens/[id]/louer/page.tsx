import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, EnTete, Squelette, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { aujourdhui } from "@/lib/dates";
import { estUuid } from "@/lib/validation";
import { mettreEnLocation } from "../../../actions";
import { ChoixLocataire } from "./choix-locataire";

export const metadata: Metadata = { title: "Mettre en location" };

export default function PageLouer({ params }: PageProps<"/tableau-de-bord/biens/[id]/louer">) {
  return (
    <Suspense fallback={<Squelette lignes={3} />}>
      <Louer params={params} />
    </Suspense>
  );
}

async function Louer({ params }: { params: PageProps<"/tableau-de-bord/biens/[id]/louer">["params"] }) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const [{ data: bien }, { data: bailActif }, { data: locataires }, { data: occupes }] = await Promise.all([
    supabase.from("biens").select("id, nom").eq("id", id).maybeSingle(),
    supabase.from("baux").select("id").eq("bien_id", id).is("fin", null).maybeSingle(),
    supabase.from("locataires").select("id, nom_complet").order("nom_complet"),
    supabase.from("baux").select("locataire_id").is("fin", null),
  ]);
  if (!bien) notFound();
  if (bailActif) redirect(`/tableau-de-bord/biens/${id}`);

  const dejaLoges = new Set((occupes ?? []).map((b) => b.locataire_id));
  const libres = (locataires ?? []).map((l) => ({
    id: l.id,
    nom: dejaLoges.has(l.id) ? `${l.nom_complet} (a déjà un bail)` : l.nom_complet,
  }));

  return (
    <>
      <EnTete titre="Mettre en location" sousTitre={bien.nom} />
      <div className={`${cls.carte} max-w-xl p-5`}>
        <Formulaire action={mettreEnLocation}>
          <input type="hidden" name="bien_id" value={bien.id} />
          <ChoixLocataire locataires={libres} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ libelle="Loyer mensuel (FCFA)">
              <input name="loyer_mensuel" inputMode="numeric" required placeholder="150 000" className={`${cls.champ} chiffres`} />
            </Champ>
            <Champ libelle="Jour d'échéance" aide="Entre le 1 et le 28 du mois.">
              <input name="jour_echeance" type="number" min={1} max={28} defaultValue={5} required className={`${cls.champ} chiffres`} />
            </Champ>
          </div>
          <Champ libelle="Date de début du bail">
            <input name="debut" type="date" required defaultValue={aujourdhui()} className={cls.champ} />
          </Champ>
          <div className="flex gap-2 pt-1">
            <BoutonEnvoi>Créer le bail</BoutonEnvoi>
            <Link href={`/tableau-de-bord/biens/${bien.id}`} className={cls.secondaire}>
              Annuler
            </Link>
          </div>
        </Formulaire>
      </div>
    </>
  );
}
