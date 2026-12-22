// Validation côté serveur. Chaque fonction renvoie la valeur propre,
// ou lève une ErreurSaisie avec un message utile, en français, au tutoiement.

export class ErreurSaisie extends Error {}

export type Etat = { erreur?: string; succes?: string };
export const ETAT_INITIAL: Etat = {};

function brut(donnees: FormData, cle: string): string {
  const v = donnees.get(cle);
  return typeof v === "string" ? v.trim() : "";
}

export function texte(
  donnees: FormData,
  cle: string,
  libelle: string,
  { min = 2, max = 120, facultatif = false }: { min?: number; max?: number; facultatif?: boolean } = {},
): string | null {
  const v = brut(donnees, cle).replace(/\s+/g, " ");
  if (!v) {
    if (facultatif) return null;
    throw new ErreurSaisie(`${libelle} : ce champ est obligatoire.`);
  }
  if (v.length < min) throw new ErreurSaisie(`${libelle} : au moins ${min} caractères.`);
  if (v.length > max) throw new ErreurSaisie(`${libelle} : ${max} caractères au maximum.`);
  return v;
}

export function texteObligatoire(
  donnees: FormData,
  cle: string,
  libelle: string,
  options: { min?: number; max?: number } = {},
): string {
  return texte(donnees, cle, libelle, options) as string;
}

/**
 * Téléphone au format international.
 * Accepte « 70 00 00 01 » (Burkina Faso, complété en +226), « 07 00 00 00 01 »
 * (Côte d'Ivoire, complété en +225), « +226 70… », « 00226 70… ».
 */
export function normaliserTelephone(saisie: string): string | null {
  let t = saisie.replace(/[\s.\-()]/g, "");
  if (!t) return null;
  if (t.startsWith("00")) t = `+${t.slice(2)}`;
  if (!t.startsWith("+")) {
    // Burkina Faso : 8 chiffres. Côte d'Ivoire : 10 chiffres, commence par 0.
    if (/^[02567]\d{7}$/.test(t)) t = `+226${t}`;
    else if (/^0\d{9}$/.test(t)) t = `+225${t}`;
    else return null;
  }
  return /^\+[1-9]\d{7,14}$/.test(t) ? t : null;
}

export function telephone(
  donnees: FormData,
  cle: string,
  libelle: string,
  { facultatif = false }: { facultatif?: boolean } = {},
): string | null {
  const v = brut(donnees, cle);
  if (!v) {
    if (facultatif) return null;
    throw new ErreurSaisie(`${libelle} : ce champ est obligatoire.`);
  }
  const t = normaliserTelephone(v);
  if (!t) {
    throw new ErreurSaisie(
      `${libelle} : numéro invalide. Exemple : 70 00 00 01 ou +33 6 12 34 56 78.`,
    );
  }
  return t;
}

export function email(donnees: FormData, cle: string, { facultatif = false } = {}): string | null {
  const v = brut(donnees, cle).toLowerCase();
  if (!v) {
    if (facultatif) return null;
    throw new ErreurSaisie("E-mail : ce champ est obligatoire.");
  }
  if (v.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
    throw new ErreurSaisie("E-mail : adresse invalide.");
  }
  return v;
}

/** Montant en FCFA : entier positif. Accepte « 150 000 » ou « 150000 ». */
export function montant(donnees: FormData, cle: string, libelle: string): number {
  const v = brut(donnees, cle).replace(/[\s\u00a0\u202f.]/g, "");
  if (!v) throw new ErreurSaisie(`${libelle} : ce champ est obligatoire.`);
  if (!/^\d+$/.test(v)) throw new ErreurSaisie(`${libelle} : un nombre entier en FCFA, sans centimes.`);
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n <= 0) throw new ErreurSaisie(`${libelle} : le montant doit être positif.`);
  if (n > 100_000_000) throw new ErreurSaisie(`${libelle} : montant trop élevé.`);
  return n;
}

export function entier(
  donnees: FormData,
  cle: string,
  libelle: string,
  min: number,
  max: number,
): number {
  const v = brut(donnees, cle);
  const n = Number(v);
  if (!v || !Number.isInteger(n) || n < min || n > max) {
    throw new ErreurSaisie(`${libelle} : un nombre entre ${min} et ${max}.`);
  }
  return n;
}

/** Date « AAAA-MM-JJ » valide. */
export function date(donnees: FormData, cle: string, libelle: string): string {
  const v = brut(donnees, cle);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new ErreurSaisie(`${libelle} : date invalide.`);
  const d = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) {
    throw new ErreurSaisie(`${libelle} : date invalide.`);
  }
  const annee = Number(v.slice(0, 4));
  if (annee < 2000 || annee > 2100) throw new ErreurSaisie(`${libelle} : date hors limites.`);
  return v;
}

export function choix<T extends string>(
  donnees: FormData,
  cle: string,
  libelle: string,
  valeurs: readonly T[],
): T {
  const v = brut(donnees, cle);
  if (!(valeurs as readonly string[]).includes(v)) {
    throw new ErreurSaisie(`${libelle} : choisis une valeur dans la liste.`);
  }
  return v as T;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function identifiant(donnees: FormData, cle: string): string {
  const v = brut(donnees, cle);
  if (!UUID.test(v)) throw new ErreurSaisie("Élément introuvable. Recharge la page.");
  return v;
}

export function estUuid(v: string): boolean {
  return UUID.test(v);
}

/** Traduit une erreur Postgres/Supabase en message lisible. */
export function messageErreurBase(erreur: { code?: string; message?: string } | null): string {
  if (!erreur) return "Une erreur est survenue. Réessaie.";
  switch (erreur.code) {
    case "23503":
      return "Impossible : cet élément est encore lié à d'autres données (un bien, un bail…).";
    case "23505":
      return "Impossible : cet élément existe déjà (par exemple un bail déjà en cours sur ce bien).";
    case "23514":
      return "Une valeur ne respecte pas le format attendu. Vérifie les champs.";
    case "P0001":
      return erreur.message ?? "Opération refusée.";
    case "42501":
      return "Accès refusé.";
    default:
      return "Une erreur est survenue. Réessaie dans un instant.";
  }
}
