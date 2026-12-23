# Fiche UX — Profil public d'un membre

- **Route** : `/u/[username]` (onglets `?tab=publications|projects|about|activity`) · **Fonctionnalité(s)** : F08 · **Version** : V1
- **Utilisateur et objectif** : un membre connecté consulte le profil d'un autre étudiant pour évaluer ce qu'il sait faire (compétences prouvées, projets publiés).
- **Action principale** : consulter les projets publiés (ou gérer son propre profil si le profil est le sien).

## Parcours
1. Arrivée depuis un projet, la recherche ou la sidebar → 2. lecture de l'identité, des statistiques et des compétences → 3. parcours des projets publiés → 4. (si c'est mon profil) actions « Mon espace » / « Modifier » ou contact via « Message ».

## Contenu et hiérarchie
1. **En-tête** : couverture tokenisée, avatar superposé, nom, `@username`, bio, établissement/filière, statistiques réelles (publications, projets, abonnés, abonnements).
2. **Onglets** : Publications, Projets (onglet par défaut F08), À propos, Activité.
3. **Projets publiés** : grille de `ProjectCard` avec compétences, compteurs et auteur.
4. **Publications** : fil de `PostCard`.
5. **À propos** : bio, établissement, filière, ancienneté, compétences (badges accessibles).
6. **Activité** : publications, projets publiés et espaces **publics** rejoints, triés par date réelle.
7. **Colonne droite (≥ 1024 px)** : à propos, compétences, activité récente. Un membre voit « Message » ; le propriétaire voit ses actions de gestion.

## États
| État | Ce que voit l'utilisateur |
|---|---|
| Chargement | route serveur (`instant = false`) : la navigation attend le rendu |
| Vide | message « Aucun projet publié pour l'instant. » ou « Aucune publication pour l'instant. » |
| Erreur | « Profil introuvable » (404) quand le username est inconnu ; erreurs de chargement gérées par les routes existantes |
| Succès | profil complet avec compétences, projets et publications |
| Hors connexion | « Pas de connexion, réessaie. » |

## Mobile (360 px) puis desktop
Colonne unique : en-tête, onglets à défilement interne, contenu de l'onglet ; les informations de la colonne droite restent accessibles via les onglets À propos et Activité. Desktop : grille `1fr / 340 px`, colonne droite sticky. Zones tactiles ≥ 44 px, aucun défilement horizontal de page.

## Accessibilité
Un seul `h1` (nom) ; onglets avec `aria-current="page"` ; badges de niveau lisibles sans la couleur (icône + texte « démontrée ») ; liens explicites ; focus visible ; aucune donnée privée exposée (e-mail, identifiants internes, espaces privés).

## Tokens et références
- Référence UI : `DESIGN.md` §15 — profil Read.cv / LinkedIn sobre, structure seulement.
- Tokens appliqués : `primary`, `secondary`, `brand`, `warning`, `success-strong`, `card`, `border`, `muted-foreground`, `shadow-card`.
- Contraste vérifié : oui, via les paires tokenisées existantes.

## Composants utilisés
`ProfileHeader`, `ProfileTabs`, `ProfileAboutCard`, `ProfileSkillsCard`, `ProfileActivityCard`, `ProjectCard`, `PostCard`, `MessageButton`, `Avatar`, `SkillBadge`, `EmptyState`, `Button`, `Card`.

## Textes (français)
- 404 : « Profil introuvable. » / « Ce membre n'existe pas ou a supprimé son compte. »
- « Mon espace » · « Modifier » · « Message » · vide : « Aucun projet publié pour l'instant. »
