import "server-only";
import { plans, type IdPlan } from "@/config/site";
import type { creerClientServeur } from "@/lib/supabase/serveur";

export type Client = Awaited<ReturnType<typeof creerClientServeur>>;

/** Le profil de l'agence connectée (nom, plan). */
export async function lireProfil(supabase: Client, userId: string) {
  const [{ data }, { data: planEffectif }] = await Promise.all([
    supabase.from("profils").select("nom_agence, telephone").eq("user_id", userId).maybeSingle(),
    // Le plan réellement appliqué : 'pro' seulement pendant l'essai ou une période payée (0007).
    supabase.rpc("plan_effectif", {}),
  ]);
  const plan: IdPlan = planEffectif === "pro" ? "pro" : "gratuit";
  return {
    nomAgence: data?.nom_agence ?? "Mon agence",
    telephone: data?.telephone ?? null,
    plan,
    limiteBiens: plans[plan].limiteBiens,
  };
}

/** Échéances d'un mois (vue avec statut calculé). La RLS limite à l'agence connectée. */
export async function lireEcheancesDuMois(supabase: Client, mois: string) {
  const { data, error } = await supabase
    .from("vue_echeances")
    .select("*")
    .eq("mois", mois)
    .order("date_limite", { ascending: true });
  if (error) throw new Error("Lecture des échéances impossible.");
  return data ?? [];
}

const ORDRE_URGENCE: Record<string, number> = { en_retard: 0, partielle: 1, a_venir: 2, payee: 3 };

export function trierParUrgence<T extends { statut: string | null; date_limite: string | null; reste_du: number | null }>(
  lignes: T[],
): T[] {
  return [...lignes].sort(
    (a, b) =>
      (ORDRE_URGENCE[a.statut ?? ""] ?? 9) - (ORDRE_URGENCE[b.statut ?? ""] ?? 9) ||
      (a.date_limite ?? "").localeCompare(b.date_limite ?? "") ||
      (b.reste_du ?? 0) - (a.reste_du ?? 0),
  );
}
