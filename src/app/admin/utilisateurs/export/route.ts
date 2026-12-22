import { exigerUtilisateur } from "@/lib/auth";
import { estAdmin, lireUtilisateurs } from "@/lib/admin";
import { LIBELLES_ETAT, LIBELLES_PLAN } from "@/lib/abonnement";
import { aujourdhui } from "@/lib/dates";
import { filtrer, lireFiltres } from "../filtres";

// Export CSV de la liste filtrée. Même porte que les pages : admin, sinon 404.
export async function GET(requete: Request) {
  const { supabase } = await exigerUtilisateur();
  if (!(await estAdmin(supabase))) return new Response("Page introuvable", { status: 404 });

  const sp = Object.fromEntries(new URL(requete.url).searchParams);
  const jour = aujourdhui();
  const lignes = filtrer(await lireUtilisateurs(supabase), lireFiltres(sp), jour);

  // Une cellule qui commence par = + - @ serait lue comme une formule par Excel : on la neutralise.
  const cellule = (v: string | number | null | undefined) => {
    let t = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
    return `"${t.replace(/"/g, '""')}"`;
  };
  const entete = ["Agence", "E-mail", "Téléphone", "Inscription", "Dernière connexion", "Dernière activité", "Plan", "État", "Fin", "Biens", "Baux en cours"];
  const corps = lignes.map((u) =>
    [
      u.nom_agence,
      u.email,
      u.telephone,
      u.inscrit_le.slice(0, 10),
      u.derniere_connexion?.slice(0, 16).replace("T", " "),
      u.derniere_activite?.slice(0, 16).replace("T", " "),
      LIBELLES_PLAN[u.plan] ?? u.plan,
      LIBELLES_ETAT[u.etat],
      u.fin,
      u.nb_biens,
      u.nb_baux_actifs,
    ]
      .map(cellule)
      .join(";"),
  );
  // BOM + « ; » : Excel en français ouvre le fichier correctement.
  const csv = "\uFEFF" + [entete.map(cellule).join(";"), ...corps].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="loyo-utilisateurs-${jour}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
