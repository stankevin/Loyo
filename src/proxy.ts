import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  SUPABASE_CLE_PUBLIQUE,
  SUPABASE_URL,
  supabaseConfigure,
} from "@/lib/supabase/config";

/**
 * Le « videur ».
 * 1. Rafraîchit la session Supabase à chaque requête (cookies).
 * 2. Renvoie vers /connexion toute visite de /tableau-de-bord sans session.
 * 3. Renvoie vers /tableau-de-bord une personne déjà connectée qui ouvre /connexion ou /inscription.
 *
 * Tout le reste est public : le site, /auth/*, /annonces/[page] (les annonces publiées d'une agence) et /rapport/[jeton] (le rapport
 * propriétaire, protégé par son jeton secret et non par un compte).
 */
export async function proxy(requete: NextRequest) {
  let reponse = NextResponse.next({ request: requete });
  const chemin = requete.nextUrl.pathname;
  const zoneProtegee =
    chemin === "/tableau-de-bord" || chemin.startsWith("/tableau-de-bord/");
  const pageDeConnexion = chemin === "/connexion" || chemin === "/inscription";

  if (!supabaseConfigure()) {
    // Mode démo : pas de base, donc pas d'espace agence.
    if (zoneProtegee) {
      return NextResponse.redirect(new URL("/connexion", requete.url));
    }
    return reponse;
  }

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE, {
    cookies: {
      getAll() {
        return requete.cookies.getAll();
      },
      setAll(aEcrire, entetes) {
        aEcrire.forEach(({ name, value }) => requete.cookies.set(name, value));
        reponse = NextResponse.next({ request: requete });
        aEcrire.forEach(({ name, value, options }) =>
          reponse.cookies.set(name, value, options),
        );
        Object.entries(entetes).forEach(([cle, valeur]) =>
          reponse.headers.set(cle, valeur),
        );
      },
    },
  });

  // getClaims vérifie la signature du jeton : on peut s'y fier.
  const { data } = await supabase.auth.getClaims();
  const connecte = Boolean(data?.claims?.sub);

  if (zoneProtegee && !connecte) {
    const url = new URL("/connexion", requete.url);
    url.searchParams.set("suite", chemin);
    return NextResponse.redirect(url);
  }
  if (pageDeConnexion && connecte) {
    return NextResponse.redirect(new URL("/tableau-de-bord", requete.url));
  }
  return reponse;
}

export const config = {
  matcher: [
    // Toutes les pages, sauf les fichiers statiques et les images.
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
