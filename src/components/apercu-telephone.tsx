import { BadgeStatut } from "@/components/ui";
import { SymboleLoyo } from "@/components/logo";

// Aperçu illustratif de l'écran « Ce mois-ci » sur téléphone.
// Données d'exemple (agence fictive), affichées comme une capture d'écran.
const LIGNES = [
  { nom: "Adjoua Koné", bien: "Studio Marcory 2", montant: "75 000", statut: "en_retard", relance: true },
  { nom: "Serge Gnagne", bien: "Studio Marcory 5", montant: "80 000", statut: "en_retard", relance: true },
  { nom: "Ibrahim Touré", bien: "Appartement B1", montant: "75 000", statut: "partielle", relance: true },
  { nom: "Konan Yao", bien: "Villa Les Flamboyants", montant: "450 000", statut: "payee", relance: false },
  { nom: "Mariam Diabaté", bien: "Appartement A3", montant: "180 000", statut: "payee", relance: false },
] as const;

export function ApercuTelephone() {
  return (
    <figure className="mx-auto w-[18.5rem] select-none" aria-label="Aperçu de l'écran Ce mois-ci de Loyo sur un téléphone">
      <div className="rounded-[2.4rem] border border-bordure-forte bg-texte p-2.5">
        <div className="overflow-hidden rounded-[1.9rem] bg-fond">
          {/* Barre d'état */}
          <div className="flex items-center justify-between px-5 pb-1 pt-3 text-[10px] font-medium text-texte-doux">
            <span className="chiffres">08:10</span>
            <span className="h-4 w-16 rounded-full bg-texte" aria-hidden="true" />
            <span>4G</span>
          </div>
          {/* En-tête de l'app */}
          <div className="flex items-center justify-between border-b border-bordure bg-surface px-4 py-2.5">
            <span className="flex items-center gap-1.5">
              <SymboleLoyo className="size-5" />
              <span className="text-sm font-semibold">Loyo</span>
            </span>
            <span className="text-[10px] text-texte-doux">Kaya Immo</span>
          </div>

          <div className="px-3.5 pb-4 pt-3">
            <p className="text-[15px] font-semibold">Ce mois-ci</p>
            <p className="text-[11px] text-texte-doux">Décembre</p>

            <div className="mt-2.5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-bordure bg-bordure">
              {[
                ["Attendu", "1 710 000"],
                ["Encaissé", "1 480 000"],
                ["En retard", "155 000", "danger"],
                ["Encaissement", "87 %"],
              ].map(([libelle, valeur, ton]) => (
                <div key={libelle} className="bg-surface px-2.5 py-2">
                  <p className="text-[9px] text-texte-doux">{libelle}</p>
                  <p className={`chiffres text-[13px] font-semibold ${ton ? "text-danger" : ""}`}>{valeur}</p>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex gap-1.5 text-[10px]">
              <span className="rounded-full border border-accent bg-accent-doux px-2 py-1 font-medium text-accent">Tout 7</span>
              <span className="rounded-full border border-bordure bg-surface px-2 py-1 text-texte-doux">En retard 2</span>
              <span className="rounded-full border border-bordure bg-surface px-2 py-1 text-texte-doux">Partiel 1</span>
            </div>

            <ul className="mt-2.5 divide-y divide-bordure rounded-lg border border-bordure bg-surface">
              {LIGNES.map((l) => (
                <li key={l.nom} className="px-2.5 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium">{l.nom}</p>
                      <p className="truncate text-[9.5px] text-texte-doux">{l.bien}</p>
                    </div>
                    <p className="chiffres shrink-0 text-[11px] font-semibold">{l.montant}</p>
                  </div>
                  <div className="mt-1 flex items-center justify-between [&>span]:scale-90 [&>span]:origin-left">
                    <BadgeStatut statut={l.statut} />
                    {l.relance ? (
                      <span className="rounded-md bg-accent px-2 py-0.5 text-[9.5px] font-medium text-sur-accent">Relancer</span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-texte-doux">
        Aperçu avec des données d&apos;exemple.
      </figcaption>
    </figure>
  );
}
