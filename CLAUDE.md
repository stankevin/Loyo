# Loyo · règles du projet

Loyo : le suivi des loyers pour les agences immobilières (Ouagadougou d'abord). Next.js 16 (App Router, Cache Components), Supabase (Postgres + Auth), Tailwind CSS 4. Tout le texte de l'interface est en français, au tutoiement.

## Sécurité (non négociable)
- Jamais de clé dans le code, jamais d'affichage du contenu de `.env.local`. Seules `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sont utilisées. La clé secrète Supabase (secret / service_role) n'est **jamais** utilisée par l'application.
- Chaque table métier a `user_id uuid not null default auth.uid()`, la RLS activée et 4 policies (select, insert, update, delete) `to authenticated` sur `(select auth.uid()) = user_id`.
- Exception voulue (0007) : `abonnements` et `paiements_abonnement` n'ont qu'une policy select (l'agence lit les siens, l'admin tout). Personne ne les écrit depuis le site : seules les fonctions `admin_…` le font.
- Espace admin `/admin` : porte à quatre niveaux. `src/proxy.ts` (pas connecté : /connexion ; pas admin : 404), le layout (`exigerAdmin()`, sinon 404), chaque Server Action (`estAdmin()` revérifié) et la base (`exiger_admin()` dans chaque fonction `admin_…`, qui note aussi l'action dans `journal_admin`). La table `admins` n'a aucune policy : on ajoute un admin seulement en SQL.
- Isolation entre agences aussi par clés étrangères composées `(x_id, user_id)`.
- Chaque Server Action et chaque page protégée appelle `exigerUtilisateur()` (src/lib/auth.ts). Chaque champ est validé côté serveur, avec un message d'erreur utile en français.
- Pas de clé secrète, même pour l'admin : ses lectures « toutes les lignes » passent par des fonctions `security definer` qui vérifient `est_admin()`.
- Les seules routes publiques sans compte : le site, `/connexion`, `/inscription`, `/auth/*`, `/rapport/[jeton]`, `/annonces` et `/annonces/[page]` (annonces publiées, lues par les fonctions `annonces_toutes_agences` et `annonces_publiques`). Tout `/tableau-de-bord` passe par `src/proxy.ts`.
- On ne modifie **jamais** une migration déjà appliquée : on crée la suivante (`0003_…`, `0004_…`).

## Conventions Next.js 16
- Le middleware s'appelle **`src/proxy.ts`** (fonction `proxy`).
- `params` et `searchParams` sont des **Promise** : on les `await`, ou on les passe à un enfant dans `<Suspense>`.
- Cache Components est activé : `cookies()`, `params`, `searchParams`, `new Date()` et les appels à la base se lisent **dans un composant enveloppé par `<Suspense>`** (ou sous un `loading.tsx`). Avant `new Date()` dans un composant serveur : `await connection()` (ou des données déjà dynamiques).
- Lire la doc fournie dans `node_modules/next/dist/docs/` avant d'utiliser une API qu'on ne connaît pas.

## Design
- Pour toute interface, lis et applique .claude/skills/frontend-design/SKILL.md.
- Direction actuelle « Le registre » (papier réglé, verts du logo, marge rouge) : docs/direction-design.md. Une seule police : Libre Franklin.
- Jetons de couleur uniquement (`bg-fond`, `text-texte`, `bg-accent`, `text-succes`, `bg-alerte-doux`…), définis dans `src/app/globals.css` (clair et sombre). Aucune couleur Tailwind brute (`bg-blue-500`), aucun dégradé.
- Le prix de Loyo est en dollars (`plans` dans src/config/site.ts, affiché par `formaterArgent()`), les loyers en FCFA.
- Montants des loyers : toujours `formaterMontant()` (src/lib/format.ts) et la classe `chiffres` (chiffres tabulaires).
- Un statut = un badge avec du texte, jamais une couleur seule.
- Mobile d'abord (375 px), zones tactiles de 44 px minimum.
- Interdits : emojis dans les titres, rangées de trois cartes identiques avec icône, textes creux (« Boostez », « Révolutionnez »), ombres partout, animations gratuites, faux témoignages, faux logos, faux chiffres d'utilisateurs.

## Commandes
- `npm run dev` : le site sur http://localhost:3000
- `npm run verifier` : lint + types + build. Doit passer avant de dire « fini ».
