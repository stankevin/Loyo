import { site } from "@/config/site";

const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 150000 → « 150 000 FCFA ». Toujours utiliser cette fonction pour un montant. */
export function formaterMontant(montant: number | null | undefined): string {
  return `${nombre.format(Math.round(montant ?? 0))}\u00a0${site.devise}`;
}

/** 150000 → « 150 000 » (sans devise, pour les tableaux denses). */
export function formaterNombre(n: number | null | undefined): string {
  return nombre.format(Math.round(n ?? 0));
}

const moisLong = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const dateCourte = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const dateLongue = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Une date « AAAA-MM-JJ » lue sans décalage horaire. */
function lireDate(iso: string): Date {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`);
}

/** « 2026-12-01 » → « décembre 2026 » */
export function formaterMois(iso: string): string {
  return moisLong.format(lireDate(iso));
}

/** « 2026-12-05 » → « 5 déc. » */
export function formaterDateCourte(iso: string): string {
  return dateCourte.format(lireDate(iso));
}

/** « 2026-12-05 » → « 5 décembre 2026 » */
export function formaterDate(iso: string): string {
  return dateLongue.format(lireDate(iso));
}

/** « +2250700000001 » → « +225 07 00 00 00 01 », « +22670000099 » → « +226 70 00 00 99 » (lisible). */
export function formaterTelephone(tel: string | null | undefined): string {
  if (!tel) return "";
  const m = /^\+225(\d{10})$/.exec(tel);
  if (m) return `+225 ${m[1].replace(/(\d{2})(?=\d)/g, "$1 ")}`;
  const bf = /^\+226(\d{8})$/.exec(tel);
  if (bf) return `+226 ${bf[1].replace(/(\d{2})(?=\d)/g, "$1 ")}`;
  return tel;
}
