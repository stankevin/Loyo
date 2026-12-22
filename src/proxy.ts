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
 * 2. Renvoie vers /connexion toute visite de /tableau-de-bord ou /admin sans session.
 * 3. /admin : une personne connectée qui n'est pas admin reçoit une 404 (on ne révèle pas que la page existe).
 *    Le layout de /admin et chaque Server Action admin revérifient, et la base aussi.
 * 4. Note la dernière activité de l'agence (au plus une fois toutes les 5 minutes, grâce à un cookie).
 * 5. Renvoie vers /tableau-de-bord une personne déjà connectée qui ouvre /connexion ou /inscription.
 *
 * Tout le reste est public : le site, /auth/*, /annonces/[page] (les annonces publiées d'une agence) et /rapport/[jeton] (le rapport
 * propriétaire, protégé par son jeton secret et non par un compte).
 */
const COOKIE_ACTIVITE = "loyo_activite";

export async function proxy(requete: NextRequest) {
  let reponse = NextResponse.next({ request: requete });
  const chemin = requete.nextUrl.pathname;
  const espaceAgence = chemin === "/tableau-de-bord" || chemin.startsWith("/tableau-de-bord/");
  const espaceAdmin = chemin === "/admin" || chemin.startsWith("/admin/");
  const zoneProtegee = espaceAgence || espaceAdmin;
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
  if (espaceAdmin) {
    const { data: admin } = await supabase.rpc("est_admin");
    if (admin !== true) {
      // Réécrit vers une adresse qui n'existe pas : la page 404 habituelle, avec le statut 404.
      const introuvable = NextResponse.rewrite(new URL("/page-introuvable", requete.url), { status: 404 });
      reponse.cookies.getAll().forEach((c) => introuvable.cookies.set(c));
      return introuvable;
    }
  }
  if (espaceAgence && connecte && !requete.cookies.get(COOKIE_ACTIVITE)) {
    await supabase.rpc("noter_activite");
    reponse.cookies.set(COOKIE_ACTIVITE, "1", {
      maxAge: 300,
      httpOnly: true,
      sameSite: "lax",
      secure: requete.nextUrl.protocol === "https:",
      path: "/",
    });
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
