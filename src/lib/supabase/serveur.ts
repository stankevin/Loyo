import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "@/lib/types";
import { SUPABASE_CLE_PUBLIQUE, SUPABASE_URL } from "./config";

/**
 * Client Supabase côté serveur (Server Components, Server Actions, Route Handlers).
 * Il agit AVEC LA SESSION de la personne connectée : la RLS s'applique.
 * Un nouveau client par requête, jamais partagé.
 */
export async function creerClientServeur() {
  // La vérification de session lit l'horloge (expiration du jeton) :
  // on attend la vraie requête avant de créer le client.
  await connection();
  const magasin = await cookies();
  return createServerClient<Database>(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE, {
    cookies: {
      getAll() {
        return magasin.getAll();
      },
      setAll(aEcrire) {
        try {
          aEcrire.forEach(({ name, value, options }) =>
            magasin.set(name, value, options),
          );
        } catch {
          // Appelé depuis un Server Component : impossible d'écrire un cookie ici.
          // Sans gravité, src/proxy.ts rafraîchit la session à chaque requête.
        }
      },
    },
  });
}
