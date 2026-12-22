// Dates du métier, en UTC (Abidjan est à UTC+0, sans heure d'été).
// À n'appeler qu'APRÈS une lecture dynamique (session, params…) : Cache Components
// interdit new Date() pendant le prérendu.

/** « 2026-12-21 » */
export function aujourdhui(): string {
  return new Date().toISOString().slice(0, 10);
}

/** « 2026-12-01 » : le premier jour du mois courant. */
export function moisCourant(): string {
  return `${aujourdhui().slice(0, 7)}-01`;
}

/** « 2026-12 » ou « 2026-12-01 » → « 2026-12-01 », sinon le mois courant. */
export function lireMois(saisie: string | string[] | undefined): string {
  const v = Array.isArray(saisie) ? saisie[0] : saisie;
  if (v && /^\d{4}-(0[1-9]|1[0-2])(-01)?$/.test(v)) {
    const annee = Number(v.slice(0, 4));
    if (annee >= 2000 && annee <= 2100) return `${v.slice(0, 7)}-01`;
  }
  return moisCourant();
}

/** Décale un mois « AAAA-MM-01 » de n mois. */
export function decalerMois(mois: string, n: number): string {
  const d = new Date(`${mois}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n, 1);
  return d.toISOString().slice(0, 10);
}

/** « 2026-12-01 » → « 2026-12 » (pour les URL). */
export function cleMois(mois: string): string {
  return mois.slice(0, 7);
}

/** L'instant présent, en millisecondes (même règle : après une lecture dynamique). */
export function maintenant(): number {
  return new Date().getTime();
}
