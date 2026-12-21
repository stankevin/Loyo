import "server-only";
import { headers } from "next/headers";

/** L'adresse publique du site (https://…), déduite de la requête si NEXT_PUBLIC_SITE_URL est absent. */
export async function origineDuSite(): Promise<string> {
  const fixe = process.env.NEXT_PUBLIC_SITE_URL;
  if (fixe && /^https?:\/\/[^/]+$/.test(fixe.replace(/\/$/, ""))) return fixe.replace(/\/$/, "");
  const h = await headers();
  const hote = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (hote.startsWith("localhost") || hote.startsWith("127.") ? "http" : "https");
  return `${proto}://${hote}`;
}

/** N'autorise qu'un retour vers une page interne de l'espace agence. */
export function cheminSur(suite: unknown): string {
  if (typeof suite === "string" && /^\/tableau-de-bord(\/[\w\-/?=&%.]*)?$/.test(suite) && !suite.startsWith("//")) {
    return suite;
  }
  return "/tableau-de-bord";
}
