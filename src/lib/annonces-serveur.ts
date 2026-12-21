import "server-only";
import type { Client } from "@/lib/donnees";

/** Efface du stockage les fichiers des photos d'une annonce (avant de supprimer l'annonce ou son bien). */
export async function effacerFichiersPhotos(supabase: Client, annonceId: string) {
  const { data: photos } = await supabase.from("annonce_photos").select("chemin").eq("annonce_id", annonceId);
  const chemins = (photos ?? []).map((p) => p.chemin);
  if (chemins.length) {
    const { error } = await supabase.storage.from("annonces").remove(chemins);
    if (error) console.error("[annonces] fichiers non effacés", error.message);
  }
}
