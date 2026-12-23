# Design system — journal d'implémentation

> **La référence UI/UX est `DESIGN.md`** (couleurs, typographie, composants, patterns,
> checklist). En cas de conflit, `DESIGN.md` gagne. Ce fichier ne décrit que l'état
> d'implémentation et l'historique des décisions.

## 1. Contexte

Réseau social modulable : le profil se construit sur des preuves (projets, compétences).
Communauté étudiante curieuse, mais le profil sert aussi au recrutement : l'identité doit
être **accueillante** et **crédible**. Mobile-first, réseau lent.

## 2. État actuel des tokens

| Sujet | Implémentation |
|---|---|
| Couleur primaire | Violet `#7C3AED` (sombre `#A78BFA`) — décision du 2026-10-29 |
| Accent de marque | Teal `#12A594` (sombre `#2DD4BF`), icônes et halos uniquement |
| Neutres | Surface `#F6F8FC`, texte `#10203F`, carte `#FFFFFF` |
| Succès / danger | `#2E9E5B` / `#D64545` ; variantes AA `success-strong` `#157347` et `danger-strong` `#B42323` |
| Rayon | `--radius: 0.875rem` (14 px), échelle 10 / 12 / 14 / 18 |
| Typographie | Inter (UI), Geist Mono (code) — variables `--font-inter` et `--font-geist-mono` |
| Ombres | `shadow-card` et `shadow-popover` (voir `DESIGN.md` §5) |
| Motion | `180 ms`, courbe `cubic-bezier(0.2, 0.8, 0.2, 1)` |
| Thème | Clair + sombre par classe (`next-themes`), `prefers-reduced-motion` respecté |
| Largeurs | `max-w-content` 640 px · `max-w-wide` 960 px · `max-w-admin` 1200 px |

Le bloc de tokens complet, prêt à copier, vit dans `DESIGN.md` §14 et dans
`src/app/globals.css`. **Ne pas dupliquer les valeurs ailleurs.**

## 3. Composants

- Primitifs : `src/components/ui/**` (shadcn/ui, `new-york`, base `neutral`, lucide).
- Maison : `PageShell`, `PageHeader`, `EmptyState`, `ErrorState`, `FormField`, `TextareaField`,
  `UsernameField`, `Avatar`, `SkillBadge`, `SkillsField`, `ProjectCard`, `PostCard`,
  `ImageUploader`, `GalleryUploader`, `ImageGallery`.
- Inventaire, variantes et états : `DESIGN.md` §6.
- **Absents** : `Dialog`, `AlertDialog`, `Toast`/`sonner`, `Alert`, `Table`. Ne pas les
  utiliser tant qu'ils ne sont pas ajoutés et documentés.

## 4. Historique

### Lot 0 — socle (2026-10-09)
- Tokens shadcn + Tailwind v4, thème clair/sombre, `FormField`, navigation haute/basse.
- Accent de l'époque : violet `oklch(0.541 0.281 293.009)` ; typographie Geist.
- Cibles tactiles `h-11`, largeurs 640/960.

### Lot 1 — auth (2026-10-09)
- `FormField` (label lié, `aria-invalid`, erreur `role="alert"`), `AuthFormSkeleton`.
- Cartes d'auth `max-w-sm` centrées, `h1` unique, **aucune top bar ni sidebar**.

### Lot 2 — profil (2026-10-09)
- `TextareaField`, `UsernameField`, `Avatar` (initiales), `SkillBadge`, `SkillsField`.
- `SkillBadge` : `declared` = `secondary`, `demonstrated` = succès + icône + libellé.

### Lot 3 — design system v2 (2026-10-29)
- **`DESIGN.md` créé** : source UI/UX opposable (14 sections + références par écran).
- Tokens alignés : surface `#F6F8FC`, texte `#10203F`, rayon 14 px, Inter, ombres
  `shadow-card`/`shadow-popover`, motion 180 ms, palette sombre dérivée.
- Primaire **conservée en violet** (décision utilisateur) ; le bleu `#2F66DB` d'`AGENTS.md`
  est remplacé.
- Tokens sémantiques AA ajoutés : `success-strong`, `danger-strong`, `brand`, `warning`, `info`.
- `Button`/`Input`/`Textarea`/`Select` : 44 px, rayon 14, transition 180 ms.
- `Badge` succès : `success-strong` + blanc (5,87:1) au lieu de `success` + blanc (3,41:1).
- Couleurs en dur purgées de `message-thread.tsx` ; `bubble.tsx` dérive déjà du primaire.
- Agents `designer`/`frontend` et rules `design-ui`/`frontend-ux` mis à jour
  (chemins `src/**` corrigés, `DESIGN.md` en tête de lecture).

### Lot 4 — refonte UX/UI (2026-12-22)
- `PageHeader` ajouté (eyebrow, `h1` unique, description, actions) et documenté `DESIGN.md` §6.
- `EmptyState`/`ErrorState` refondus : tuile d'icône tokenisée, hiérarchie titre/description,
  cause explicite et action « Réessayer ».
- `Sidebar` : groupes « Explorer » / « Mon espace », état actif `secondary` + barre violette
  3 px, repli explicite, dropdown compte, top bar mobile solide (sans `backdrop-blur`).
- `ProjectsCatalog` connecté aux vraies données (`listProjectsV15` via
  `loadProjectsCatalogFeed` / `loadProjectsCatalogPage`) : recherche, compétences (AND, max 5),
  types, auteur, URL partageable, pagination curseur, états vide/erreur.
- `ProjectCard` sans surimpression ni dégradé : visuel, titre et extrait lisibles, compteurs
  et compétences ; `ProjectFeed` conserve les filtres actifs.
- Actualités, Mes projets, Espaces, Recherche, profils et auth alignés sur `PageHeader`,
  cibles 44 px, `aria-current` et animations `clink-rise`/`clink-stagger` (180 ms, réduites
  sous `prefers-reduced-motion`).
- Messagerie : seules les classes visuelles ont changé (tokens, 44 px, textes ≥ 12 px) ;
  chiffrement E2E et logique temps réel intacts.

### Lot 5 — accueil 3 colonnes (2026-12-22)
- Direction visuelle : sidebar blanche avec logo « C », navigation icônes + libellés,
  profil et bouton « Se déconnecter » séparés en pied.
- Accueil : barre de recherche en tête de colonne centrale, bannière de bienvenue violette
  avec avatar réel, compositeur blanc à actions (« Photo », « Projet », « Espace »,
  « Publier ») et fil de cartes blanches arrondies.
- Colonne droite (≥ 1024 px) : « Projets tendance » et « Personnes à suivre » alimentés
  par les vraies données (`loadProjectsCatalogFeed`, `listSuggestedProfiles`), plus un CTA
  « Lancer ton projet ». Aucun événement ou utilisateur fictif.
- `PostCard` : en-tête auteur 48 px, méta « temps · Actualités », texte lisible, galerie
  arrondie, actions cœur/commentaire et lien direct vers le post.
- `FeedProject` expose désormais `type` pour les libellés de la colonne droite.

### Lot 6 — profil 3 colonnes (2026-12-23)
- En-tête profil : couverture en dégradé de tokens, avatar superposé, identité, bio, établissement/filière et statistiques réelles (publications, projets, abonnés aux projets, abonnements).
- Onglets profil (Publications, Projets, À propos, Activité) avec soulignement violet et `aria-current` ; `/me/profile` ouvre Publications, `/u/[username]` garde Projets comme action principale F08.
- Colonne droite : complétion réelle du profil, à propos, compétences et activité récente (posts, projets, espaces publics rejoins via `listSpaceMembershipsForProfile`). Aucune photo de couverture inventée ni de compteur fictif.
- `/me/profile` et `/u/[username]` partagent `ProfileHeader`, `ProfileTabs` et les cartes profil ; les projets en brouillon restent visibles uniquement sur le hub privé.
- Compteurs ajoutés dans les repositories : `countPostsByAuthor`, `countPublishedProjectsByAuthor`, `countProjectFollowersByAuthor`, `countProjectFollowsByProfile`.
- Les espaces rejoints affichés sur un profil public sont limités aux espaces publics non archivés.

## 5. Reste à faire

- Ajouter `dialog`, `alert-dialog`, `sonner`, `alert`, `table` si un écran en a besoin
  (ajout + mise à jour de `DESIGN.md` §6).
- Audit visuel 360 / 768 / 1024 px de chaque écran (checklist `DESIGN.md` §13).
- Vérifier les contrastes après tout nouveau composant.
