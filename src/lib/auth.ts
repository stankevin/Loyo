import "server-only";
import { redirect } from "next/navigation";
import { creerClientServeur } from "@/lib/supabase/serveur";
import { supabaseConfigure } from "@/lib/supabase/config";

export type Utilisateur = { id: string; email: string | null };

/**
 * À appeler en PREMIER dans chaque Server Action et chaque page protégée.
 * Renvoie le client Supabase (lié à la session) et l'utilisateur vérifié,
 * ou redirige vers /connexion.
 */
export async function exigerUtilisateur() {
  if (!supabaseConfigure()) redirect("/connexion");
  const supabase = await creerClientServeur();
  const { data, error } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (error || !sub) redirect("/connexion");
  const utilisateur: Utilisateur = {
    id: sub,
    email: typeof data.claims.email === "string" ? data.claims.email : null,
  };
  return { supabase, utilisateur };
}

/** Comme exigerUtilisateur, mais sans rediriger : renvoie null si personne n'est connecté. */
export async function utilisateurFacultatif(): Promise<Utilisateur | null> {
  if (!supabaseConfigure()) return null;
  const supabase = await creerClientServeur();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (!sub) return null;
  return {
    id: sub,
    email: typeof data.claims.email === "string" ? data.claims.email : null,
  };
}
