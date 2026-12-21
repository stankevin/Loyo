import Link from "next/link";
import { cls } from "@/components/ui";
import { planSurDemande, plans } from "@/config/site";
import { formaterMontant } from "@/lib/format";

/** Les trois offres, en lignes (pas de rangée de cartes). */
export function TableauTarifs() {
  const offres = [
    {
      nom: plans.gratuit.nom,
      prix: "Gratuit",
      biens: `Jusqu'à ${plans.gratuit.limiteBiens} biens`,
      texte: plans.gratuit.description,
      action: { href: "/inscription", libelle: "Commencer", principal: false },
    },
    {
      nom: plans.pro.nom,
      prix: `${formaterMontant(plans.pro.prixMensuel)} / mois`,
      biens: `Jusqu'à ${plans.pro.limiteBiens} biens`,
      texte: plans.pro.description,
      action: { href: "/inscription", libelle: "Commencer gratuitement", principal: true },
    },
    {
      nom: planSurDemande.nom,
      prix: `À partir de ${formaterMontant(planSurDemande.prixIndicatif)} / mois`,
      biens: `Jusqu'à ${planSurDemande.limiteBiens} biens`,
      texte: "Pour les agences avec un gros portefeuille. On en parle ensemble.",
      action: null,
    },
  ];
  return (
    <div className="mt-8 overflow-hidden rounded-xl border border-bordure">
      {offres.map((o, i) => (
        <div
          key={o.nom}
          className={`grid items-center gap-3 px-5 py-5 sm:grid-cols-[1fr_1.2fr_auto] sm:gap-6 ${
            i > 0 ? "border-t border-bordure" : ""
          } ${o.action?.principal ? "bg-accent-doux" : "bg-surface"}`}
        >
          <div>
            <p className="font-semibold">{o.nom}</p>
            <p className="text-sm text-texte-doux">{o.biens}</p>
          </div>
          <div>
            <p className="chiffres font-semibold">{o.prix}</p>
            <p className="text-sm text-texte-doux">{o.texte}</p>
          </div>
          <div>
            {o.action ? (
              <Link href={o.action.href} className={o.action.principal ? cls.principal : cls.secondaire}>
                {o.action.libelle}
              </Link>
            ) : (
              <span className="text-sm text-texte-doux">Sur demande</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
