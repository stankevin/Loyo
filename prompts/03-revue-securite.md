# Revue de sécurité de Loyo

Relis tout le code comme un auditeur. Pour chaque point : conforme, ou corrigé (fichier et ligne).

1. **Secrets** : aucune clé dans le code ni dans git. `.env.local` ignoré. Aucune utilisation de la clé secrète Supabase.
2. **Base** : chaque table a `user_id`, la RLS activée, 4 policies sur `(select auth.uid()) = user_id`, des clés étrangères composées `(x_id, user_id)`. Les fonctions SECURITY DEFINER ont `set search_path = ''` et des droits d'exécution limités.
3. **Videur** : `src/proxy.ts` protège tout `/tableau-de-bord`. Les seules routes publiques sont le site, `/connexion`, `/inscription`, `/auth/*`, `/rapport/[jeton]`.
4. **Server Actions** : chacune appelle `exigerUtilisateur()` en premier, valide chaque champ côté serveur (type, longueur, liste de valeurs, montant entier positif) et ne fait jamais confiance à un `user_id` envoyé par le navigateur.
5. **Accès croisés** : un identifiant venu du formulaire (bien, locataire, échéance…) ne permet jamais d'agir sur les données d'une autre agence (RLS + vérification).
6. **Rapport propriétaire** : jeton long et aléatoire, rien d'autre n'est exposé, page `noindex`, message neutre si le jeton est faux.
7. **Redirections** : un paramètre de retour (`suite`) ne peut renvoyer que vers un chemin interne commençant par `/`.
8. **Liens WhatsApp** : numéro réduit aux chiffres, texte encodé avec `encodeURIComponent`.
9. **Affichage** : aucun `dangerouslySetInnerHTML` avec des données saisies.
10. **Limites du plan** : vérifiées côté serveur.
