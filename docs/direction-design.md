# Loyo · direction de design « Le registre »

Plan écrit avant le code, en suivant `.claude/skills/frontend-design/SKILL.md`.
Les règles de `CLAUDE.md` (jetons, badges de statut, 44 px, pas de dégradé) passent avant tout.

## Le sujet

- **Produit** : le suivi des loyers d'une agence immobilière de Ouagadougou qui gère 30 à 200 logements.
- **Public** : le gérant ou la gérante d'agence, surtout sur téléphone. Aujourd'hui, ses loyers vivent dans un
  cahier à grands carreaux, écrits au stylo bille bleu, avec une marge rouge, et dans WhatsApp.
- **Travail du site** : faire créer une agence (et charger l'exemple Kaya Immo).
- **Travail de l'application** : voir qui n'a pas payé, relancer, noter le paiement.

Le monde visuel vient de là : **le registre des loyers**. Papier réglé, encre, marge rouge, tampon
« Payé ». Pas un tableau de bord SaaS.

## Couleurs : les verts (révision du 21 décembre 2026, à la demande du client)

Le client aime les combinaisons de verts. Les verts viennent de son logo (les collines) : la nuit des
manguiers, la feuille, la pousse. Le registre reste le sujet : papier réglé, encre, marge rouge.

| Nom      | Clair     | Sombre    | Rôle |
|----------|-----------|-----------|------|
| Papier   | `#F3F7F2` | `#0B1712` | Fond. Papier à peine teinté de vert, pas crème. |
| Encre    | `#0F2B20` | `#E4F0E8` | Texte. Un vert forêt presque noir. |
| Feuille  | `#17663F` | `#6FD39D` | La seule couleur d'action (boutons, liens, onglet actif). |
| Forêt    | `#103B2A` | `#123425` | Les grands aplats : rapport du propriétaire, dernier appel, bandeau de connexion. |
| Pousse   | `#B9E08A` | `#B9E08A` | Uniquement posée sur la forêt : barres d'avancement et bouton du dernier appel. |
| Réglure  | `#C9DCCD` | `#24402F` | Les lignes du cahier : séparations, bordures. |
| Marge    | `#B42318` | `#FF8F84` | Rouge = en retard, et rien d'autre. |

Statuts : **payé** en vert herbe `#2F6E1F` (distinct de la feuille des boutons), **partiel** en ocre
`#8A5300`. Contrastes mesurés : textes ≥ 5,3:1 en clair et ≥ 6,8:1 en sombre.

Accueil (demande du client : « un vert plus présent ») : l'ouverture est un bandeau vert forêt avec la page
du registre posée dessus comme une feuille blanche ; les règles de section sont en vert feuille ; le rapport
du propriétaire est sur un fond vert pâle ; le dernier appel reprend le vert forêt.

Relecture contre le brief : un fond presque noir avec un seul vert acide est un défaut connu. On l'évite :
le fond reste clair, le vert d'action est profond, et la pousse claire n'apparaît que sur la forêt.

## Typographie

Une seule famille : **Libre Franklin** (Google Fonts). C'est la grotesque des formulaires, des reçus et des
registres imprimés. Elle a des chiffres tabulaires pour les colonnes de montants et des graisses très fortes
pour les titres.

- Titres : 800, approche −0,025 em, interlignage 1,05 à 1,1.
- Texte : 400, 16 px, interlignage 1,55, lignes de moins de 70 caractères.
- Libellés : 600, en minuscules (jamais de capitales espacées).
- Échelle (Bringhurst) : 12 · 14 · 16 · 18 · 21 · 24 · 30 · 36 · 48 · 60 px.

## Mise en page

Tout est aligné à gauche, avec un bord droit irrégulier. Les montants sont alignés à droite, en colonne.
Sur ordinateur, chaque section a une colonne de gauche pour son titre, comme la colonne des dates d'un
registre. Sur téléphone, le titre passe au-dessus.

```
Accueil, ordinateur
┌──────────────────────────────────────────────────────────────────┐
│ [logo] Loyo                      Tarifs  Connexion  [Créer…]     │
├──────────────────────────────────────────────────────────────────┤
│ Chaque matin, tu sais       ┃ Décembre, Kaya Immo                │
│ qui n'a pas payé            ┃ Aminata Kinda        75 000  [Retard]│
│ son loyer.                  ┃ Serge Nikiéma       80 000  [Retard]│
│ Texte court.                ┃ Ibrahim Traoré     175 000  [Partiel│
│ [Créer mon agence]  Tarifs  ┃ Fatou Sanou    350 000  [Payé]  │
│                             ┃ Encaissé  1 480 000 sur 1 710 000  │
├─────────────┬────────────────────────────────────────────────────┤
│ Titre de    │ Contenu en lignes réglées, pas en cartes           │
│ section     │ ────────────────────────────────────────────────── │
└─────────────┴────────────────────────────────────────────────────┘
```

- **Ouverture** : le titre à gauche, à droite la page du registre (la pièce marquante du site).
- **Ce que Loyo remplace** : un tableau à deux colonnes, Avant et Avec Loyo, une ligne par habitude.
- **Ta matinée** : 8 h 10, 8 h 12, 14 h 00. C'est une vraie suite, donc les heures servent de repères.
- **Ouagadougou** : quatre faits en liste, sans photo (les photos d'Abidjan ont été retirées avec le changement de ville).
- **Le propriétaire** : le texte et le rapport, à plat, sans cadre de téléphone.
- **Tarifs** : un tableau réglé à trois colonnes. Le plan recommandé est marqué par un filet bleu et le mot
  « Recommandé », pas par une carte sombre.
- **Questions** : des lignes réglées qui s'ouvrent, sans cartes ni icônes.
- **Dernier appel** : une bande simple, titre et bouton, sans panneau sombre ni cercles décoratifs.

## Principes

1. **Une seule audace : la page du registre** de l'ouverture, avec sa marge rouge, ses lignes et ses tampons.
   Tout le reste est calme.
2. **Les lignes portent la structure.** Des filets horizontaux à la place des cartes. Des arrondis faibles
   et hiérarchisés : 4 px pour les champs et les badges, 8 px pour les panneaux. Aucune ombre.
3. **Une couleur, un sens.** Bleu = agir. Rouge = en retard. Vert = payé. Ocre = partiel.
4. **Pas de décor de gabarit.** Pas de sur-titres en capitales, pas de « A · B · C » (des virgules, ou des
   colonnes), pas de « → » dans les boutons, pas de tuiles d'icônes.
5. **Pas d'animation au défilement.** Seuls les gestes de la personne bougent (ouvrir, fermer, valider).
6. **Les mots du métier.** « Encaisser », « Relancer », « Loyer en retard ». Un bouton dit ce qu'il fait.

## Relecture du plan face au brief

Exercice : « une page d'accueil pour un logiciel de gestion locative ». La réponse par défaut serait :
fond crème ou blanc, bleu SaaS `#2563EB`, sur-titre en capitales, aperçu à tuiles de chiffres, trois cartes
à icônes, trois cartes de tarifs dont une sombre, FAQ en cartes, panneau final sombre. C'était presque
exactement la version Banani.

Ce que j'ai changé, et pourquoi :

- **Le bleu.** Premier jet : un bleu vif d'action, donc le bleu SaaS par défaut. Corrigé en bleu de
  stylo bille `#1F3A93`, toujours posé sur du papier réglé avec une marge rouge : il se lit comme de
  l'encre, pas comme une marque de logiciel.
- **Le crème** (trait n° 1 du skill) devient un blanc froid de cahier.
- **Les cartes identiques** (trait n° 4) deviennent des lignes réglées. Ça vient du sujet, un registre,
  et pas d'une mise en page de journal : aucune colonne dense, arrondis conservés sur les contrôles.
- **DM Sans + Inter**, deux sans-serif trop proches, deviennent une seule famille choisie pour le sujet
  (formulaires et reçus).
- **Le panneau final sombre à cercles** et **la photo en médaillon** sont du décor : retirés.

## Notes pour les prochaines passes

- Le logo (toits bleus, collines vertes) a fourni le vert « payé ». Garder ce lien.
- Si on ajoute une illustration, la chercher dans le registre (tampon, reçu, page) plutôt qu'en abstrait.
