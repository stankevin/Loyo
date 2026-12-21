"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/types";
import { SUPABASE_CLE_PUBLIQUE, SUPABASE_URL } from "./config";

/** Client Supabase côté navigateur (composants "use client"). */
export function creerClientNavigateur() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE);
}
