import type { Metadata } from "next";
import Link from "next/link";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Champ, cls } from "@/components/ui";
import { plans } from "@/config/site";
import { sInscrire } from "../actions";

export const metadata: Metadata = { title: "Créer ton agence" };

export default function PageInscription() {
  return (
    <div className={`${cls.carte} p-6`}>
      <h1 className="text-xl font-semibold tracking-tight">Crée ton agence</h1>
      <p className="mt-1 text-sm text-texte-doux">
        Gratuit jusqu&apos;à {plans.gratuit.limiteBiens} biens. Sans carte bancaire.
      </p>
      <Formulaire action={sInscrire} className="mt-5 space-y-4">
        <Champ libelle="Nom de l'agence" aide="Il signe tes relances WhatsApp et tes rapports.">
          <input name="nom_agence" autoComplete="organization" required maxLength={80} placeholder="Kaya Immo" className={cls.champ} />
        </Champ>
        <Champ libelle="E-mail">
          <input name="email" type="email" autoComplete="email" inputMode="email" required className={cls.champ} />
        </Champ>
        <Champ libelle="Mot de passe" aide="8 caractères au minimum.">
          <input name="mot_de_passe" type="password" autoComplete="new-password" required minLength={8} className={cls.champ} />
        </Champ>
        <BoutonEnvoi className="w-full">Créer mon compte</BoutonEnvoi>
        <p className="text-xs text-texte-doux">
          En créant un compte, tu acceptes les{" "}
          <Link href="/conditions" className={cls.lien}>conditions d&apos;utilisation</Link> et la{" "}
          <Link href="/confidentialite" className={cls.lien}>politique de confidentialité</Link>.
        </p>
      </Formulaire>
      <p className="mt-5 text-sm text-texte-doux">
        Déjà un compte ?{" "}
        <Link href="/connexion" className={cls.lien}>Connecte-toi</Link>
      </p>
    </div>
  );
}
