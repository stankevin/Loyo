// Adresse et clé PUBLIQUE (publishable) du projet Supabase.
// Ces deux valeurs sont faites pour être vues par le navigateur : la sécurité
// repose sur la RLS de la base, pas sur leur secret.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_CLE_PUBLIQUE =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Vrai quand .env.local est rempli. Sinon, le site tourne en « mode démo ». */
export function supabaseConfigure(): boolean {
  return SUPABASE_URL.startsWith("https://") && SUPABASE_CLE_PUBLIQUE.length > 20;
}
