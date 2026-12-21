import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, cls } from "@/components/ui";
import { supabaseConfigure } from "@/lib/supabase/config";
import { seConnecter } from "../actions";

export const metadata: Metadata = { title: "Connexion" };

export default function PageConnexion({ searchParams }: PageProps<"/connexion">) {
  return (
    <div className={`${cls.carte} p-6`}>
      <h1 className="text-xl font-semibold tracking-tight">Connexion</h1>
      <p className="mt-1 text-sm text-texte-doux">Retrouve les loyers de ton agence.</p>
      {!supabaseConfigure() ? (
        <p className="mt-4 rounded-lg bg-alerte-doux px-3 py-2 text-sm text-alerte">
          Mode démo : la base n&apos;est pas encore branchée. La connexion est désactivée.
        </p>
      ) : null}
      <Suspense fallback={<div className="mt-5 h-56 rounded-lg bg-surface-2" />}>
        <FormulaireConnexion searchParams={searchParams} />
      </Suspense>
      <p className="mt-5 text-sm text-texte-doux">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className={cls.lien}>
          Crée ton agence
        </Link>
      </p>
    </div>
  );
}

async function FormulaireConnexion({
  searchParams,
}: {
  searchParams: PageProps<"/connexion">["searchParams"];
}) {
  const sp = await searchParams;
  const suite = typeof sp.suite === "string" ? sp.suite : "";
  const lienInvalide = sp.erreur === "lien";
  return (
    <Formulaire action={seConnecter} className="mt-5 space-y-4">
      {lienInvalide ? (
        <p className="rounded-lg bg-danger-doux px-3 py-2 text-sm text-danger">
          Ce lien de confirmation n&apos;est plus valable. Connecte-toi ou recommence l&apos;inscription.
        </p>
      ) : null}
      <input type="hidden" name="suite" value={suite} />
      <Champ libelle="E-mail">
        <input name="email" type="email" autoComplete="email" inputMode="email" required className={cls.champ} />
      </Champ>
      <Champ libelle="Mot de passe">
        <input name="mot_de_passe" type="password" autoComplete="current-password" required className={cls.champ} />
      </Champ>
      <BoutonEnvoi className="w-full">Se connecter</BoutonEnvoi>
    </Formulaire>
  );
}
