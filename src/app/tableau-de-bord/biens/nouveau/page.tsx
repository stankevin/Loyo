import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { EnTete, Squelette, Vide, cls } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { lireProfil } from "@/lib/donnees";
import { ajouterBien } from "../../actions";
import { ChampsBien } from "../champs-bien";

export const metadata: Metadata = { title: "Ajouter un bien" };

export default function PageNouveauBien() {
  return (
    <Suspense fallback={<Squelette lignes={3} />}>
      <NouveauBien />
    </Suspense>
  );
}

async function NouveauBien() {
  const { supabase, utilisateur } = await exigerUtilisateur();
  const [profil, { data: proprios }, { count }] = await Promise.all([
    lireProfil(supabase, utilisateur.id),
    supabase.from("proprietaires").select("id, nom_complet").order("nom_complet"),
    supabase.from("biens").select("id", { count: "exact", head: true }),
  ]);

  if ((count ?? 0) >= profil.limiteBiens) {
    return (
      <>
        <EnTete titre="Ajouter un bien" />
        <Vide
          titre={`Ton plan permet ${profil.limiteBiens} biens`}
          texte="Pour en gérer davantage, passe au plan supérieur. Écris-nous, on s'en occupe."
          actions={<Link href="/tarifs" className={cls.principal}>Voir les tarifs</Link>}
        />
      </>
    );
  }

  if (!proprios?.length) {
    return (
      <>
        <EnTete titre="Ajouter un bien" />
        <Vide
          titre="D'abord, le propriétaire"
          texte="Chaque bien appartient à un propriétaire. Ajoute-le, puis reviens ici."
          actions={
            <Link href="/tableau-de-bord/proprietaires/nouveau?retour=bien" className={cls.principal}>
              Ajouter un propriétaire
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      <EnTete titre="Ajouter un bien" sousTitre={`${count ?? 0} sur ${profil.limiteBiens} biens utilisés`} />
      <div className={`${cls.carte} max-w-xl p-5`}>
        <Formulaire action={ajouterBien}>
          <ChampsBien proprietaires={proprios} />
          <div className="flex gap-2 pt-1">
            <BoutonEnvoi>Ajouter le bien</BoutonEnvoi>
            <Link href="/tableau-de-bord/biens" className={cls.secondaire}>
              Annuler
            </Link>
          </div>
        </Formulaire>
      </div>
    </>
  );
}
