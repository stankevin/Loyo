import { BadgeStatut } from "@/components/ui";

// La page du registre : la pièce marquante de l'accueil (docs/direction-design.md).
// Un vrai tableau, lisible par les lecteurs d'écran, avec les données de l'exemple Kaya Immo
// (celles que charge le bouton « Charger l'exemple » de l'espace agence).

type Ligne = {
  jour: string;
  nom: string;
  logement: string;
  montant: string;
  detail?: string;
  statut: "en_retard" | "partielle" | "payee";
};

const LIGNES: Ligne[] = [
  { jour: "1er", nom: "Aminata Kinda", logement: "Studio Gounghin 2", montant: "75\u00a0000", statut: "en_retard" },
  { jour: "1er", nom: "Serge Nikiéma", logement: "Studio Gounghin 5", montant: "80\u00a0000", statut: "en_retard" },
  {
    jour: "10",
    nom: "Ibrahim Traoré",
    logement: "Appartement B1, Zone du Bois",
    montant: "175\u00a0000",
    detail: "reste 75\u00a0000",
    statut: "partielle",
  },
  { jour: "1er", nom: "Fatou Sanou", logement: "Duplex Koulouba", montant: "350\u00a0000", statut: "payee" },
  { jour: "5", nom: "Mariam Compaoré", logement: "Appartement A3, Zone du Bois", montant: "180\u00a0000", statut: "payee" },
];

export function PageRegistre() {
  return (
    <figure className="relative overflow-hidden rounded-lg border border-bordure bg-surface text-texte">
      {/* La marge rouge du cahier. */}
      <span aria-hidden="true" className="absolute inset-y-0 left-12 w-0.5 bg-danger/80 sm:left-14" />
      <table className="w-full border-collapse text-left">
        <caption className="border-b-2 border-bordure px-4 pb-3 pt-4 text-left sm:pl-[4.5rem]">
          <span className="block text-lg font-extrabold">Décembre, Kaya Immo</span>
          <span className="block text-sm text-texte-doux">Le registre du matin, trié par urgence</span>
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Dû le</th>
            <th scope="col">Locataire et logement</th>
            <th scope="col">Loyer en FCFA et statut</th>
          </tr>
        </thead>
        <tbody>
          {LIGNES.map((l) => (
            <tr key={l.nom} className="border-b border-bordure">
              <td className="chiffres w-12 py-3 pr-2 text-right align-top text-sm text-texte-doux sm:w-14">{l.jour}</td>
              <th scope="row" className="py-3 pl-4 pr-2 text-left align-top font-normal sm:pl-5">
                <span className="block font-bold">{l.nom}</span>
                <span className="block text-sm text-texte-doux">{l.logement}</span>
              </th>
              <td className="py-3 pr-4 text-right align-top">
                <span className="chiffres block font-bold">{l.montant}</span>
                <span className="mt-1 flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
                  {l.detail ? <span className="chiffres text-xs text-texte-doux">{l.detail}</span> : null}
                  <span className={l.statut === "payee" ? "" : "-rotate-2"}>
                    <BadgeStatut statut={l.statut} />
                  </span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td />
            <td colSpan={2} className="px-4 py-3.5 text-sm sm:pl-5">
              <span className="chiffres">
                Encaissé <strong>1&nbsp;480&nbsp;000&nbsp;F</strong> sur 1&nbsp;710&nbsp;000&nbsp;F. Trois relances à
                faire.
              </span>
            </td>
          </tr>
        </tfoot>
      </table>
      <figcaption className="sr-only">Exemple avec Kaya Immo, une agence fictive.</figcaption>
    </figure>
  );
}

/** Le message que prépare le bouton « Relancer » (texte exact de l'application). */
export function MessageRelance() {
  return (
    <figure className="max-w-sm">
      <blockquote className="rounded-lg rounded-tl-none bg-succes-doux px-4 py-3 text-[15px] leading-relaxed text-texte">
        Bonjour Aminata, votre loyer de décembre 2026 (75&nbsp;000&nbsp;FCFA) pour Studio Gounghin 2 n&apos;est pas encore
        réglé. Merci de nous contacter. Kaya Immo
      </blockquote>
      <figcaption className="mt-2 text-sm text-texte-doux">
        Le message s&apos;ouvre dans WhatsApp. Tu le relis, puis tu l&apos;envoies depuis ton numéro.
      </figcaption>
    </figure>
  );
}
