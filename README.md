# Loyo

Les loyers de ton agence, sous contrôle.

Pour les agences qui gèrent 30 à 200 logements, Loyo montre chaque matin qui n'a pas payé, relance en un clic sur WhatsApp et envoie le rapport au propriétaire.

## Comment c'est rangé

| Dossier | Rôle |
|---|---|
| `src/app/(site)` | Le site public : accueil, tarifs, pages légales |
| `src/app/(auth)` | Connexion et inscription |
| `src/app/tableau-de-bord` | L'espace agence (protégé) |
| `src/app/rapport/[jeton]` | Le rapport public d'un propriétaire (lien secret) |
| `src/lib` | Supabase, authentification, formats, types |
| `src/config/site.ts` | Nom, slogan, devise, plans |
| `src/proxy.ts` | Le « videur » : protège `/tableau-de-bord` |
| `supabase/migrations` | Le schéma de la base, dans l'ordre |
| `docs/` | Le cahier des charges |

## Démarrer

1. `npm install`
2. Copier `.env.example` en `.env.local` et y mettre l'adresse et la clé **publique** (publishable) du projet Supabase.
3. `npm run dev`, puis ouvrir http://localhost:3000

Sans `.env.local`, le site s'affiche en **mode démo** (pas de connexion possible).

## Vérifier

`npm run verifier` lance le lint, la vérification des types et la construction.

Les règles du projet sont dans `CLAUDE.md`.
