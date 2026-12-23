# Fiche UX — Mon profil (hub privé)

- **Route** : `/me/profile` (onglets `?tab=publications|projects|about|activity`) · **Fonctionnalité(s)** : F10 + F11 + F05/F06 · **Version** : V1
- **Utilisateur et objectif** : un membre connecté retrouve son identité publique, ses statistiques et ses contenus pour publier ou compléter son profil en moins de 30 secondes.
- **Action principale** : consulter ses publications et accéder à la création de contenu ; sur les autres onglets, gérer ses projets ou modifier son profil.

## Parcours
1. Arrivée depuis la sidebar ou le profil public → 2. lecture de l'en-tête et des statistiques → 3. publications, projets, à propos ou activité → 4. création/modification via le compositeur, `/posts/new`, `/me/projects/new` ou `/me/profile/edit`.

## Contenu et hiérarchie
1. **En-tête** : couverture tokenisée, avatar superposé, nom, `@username`, bio, établissement/filière, actions « Modifier le profil » et « Voir mon profil public ».
2. **Statistiques réelles** : publications, projets, abonnés aux projets, abonnements aux projets.
3. **Onglets** : Publications (défaut), Projets, À propos, Activité.
4. **Publications** : compositeur réel, fil de `PostCard`, lien « Gérer mes publications ».
5. **Projets** : projets publiés et brouillons, compteurs et actions Modifier/Voir.
6. **À propos** : bio, établissement, filière, ancienneté et compétences.
7. **Activité** : publications, projets et espaces rejoints triés par date réelle.
8. **Colonne droite (≥ 1024 px)** : complétion du profil, à propos, compétences, activité récente.

## États
| État | Ce que voit l'utilisateur |
|---|---|
| Chargement | route serveur (`instant = false`) : la navigation attend le rendu |
| Vide | message et action adaptés par onglet (créer une publication, créer un projet, ajouter des compétences) |
| Erreur | redirection vers l'onboarding si le profil manque ; erreurs de chargement gérées par les routes existantes |
| Succès | profil complet avec statistiques, onglets et contenus réels |
| Hors connexion | « Pas de connexion, réessaie. » (état global) |

## Mobile (360 px) puis desktop
Colonne unique : en-tête, onglets à défilement interne, contenu ; la carte de complétion apparaît sous les onglets sur Publications. Desktop : grille `1fr / 340 px`, colonne droite sticky avec cartes de profil. Aucun défilement horizontal de page ; cibles ≥ 44 px.

## Accessibilité
Un seul `h1` (nom affiché) ; onglets avec `aria-current="page"` ; barre de progression native étiquetée ; les icônes de complétion sont doublées par « Terminé » / « À faire » pour les lecteurs d'écran ; focus visible sur tous les liens ; aucune donnée privée ni compteur inventé.

## Tokens et références
- Référence UI : `DESIGN.md` §15 — profil Read.cv / LinkedIn sobre, structure seulement.
- Tokens appliqués : `primary`, `secondary`, `brand`, `warning`, `success-strong`, `card`, `border`, `muted-foreground`, `shadow-card`, rayons 12/14, transitions 180 ms.
- Contraste vérifié : oui, via les paires tokenisées existantes.

## Composants utilisés
`ProfileHeader`, `ProfileTabs`, `ProfileCompletionCard`, `ProfileAboutCard`, `ProfileSkillsCard`, `ProfileActivityCard`, `HomeComposer`, `PostCard`, `ProjectCard`, `ImageGallery`, `Avatar`, `SkillBadge`, `EmptyState`, `Button`, `Badge`, `Card`.

## Textes (français)
- « Modifier le profil » · « Voir mon profil public » · « Quoi de neuf, {prénom} ? » · « Publier ».
- « Complète ton profil » · « {n} % complété » · « Ton profil est complet. ».
- « Aucune publication pour l'instant » · « Aucun projet pour l'instant » · « Activité récente ».
