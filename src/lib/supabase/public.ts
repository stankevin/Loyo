import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";
import { SUPABASE_CLE_PUBLIQUE, SUPABASE_URL } from "./config";

/**
 * Client Supabase ANONYME (clé publique, sans session ni cookie).
 * Sert uniquement au rapport public, via la fonction rapport_proprietaire.
 */
export function creerClientPublic() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
