# FasoGuide Design System

## Identité

Le systeme porte la direction artistique **FasoPulse** sans exposer ce nom aux utilisateurs. Le nom visible du produit reste FasoGuide.

La typographie utilise uniquement les familles système. Cette décision évite les téléchargements de fontes, améliore le chargement sur faible bande passante et conserve une lecture fiable sur les appareils couramment utilisés au Burkina Faso.

## Principes

- La clarté précède la décoration.
- Une seule action principale par écran.
- Les informations vérifiées doivent être immédiatement identifiables.
- Les composants restent utilisables au clavier, au tactile et avec un lecteur d’écran.
- Les états visuels ne sont jamais communiqués uniquement par la couleur.
- Les comportements existants ne sont pas modifiés dans cette phase.

## Tokens

Les tokens sont centralisés dans `apps/web/src/styles.css`.

### Couleurs semantiques

| Token | Rôle |
|---|---|
| `--color-bg` | Fond principal |
| `--color-surface` | Cartes, champs et panneaux |
| `--color-text-primary` | Titres et contenu principal |
| `--color-text-secondary` | Métadonnées et texte d’aide |
| `--color-primary` | Actions principales, liens forts et navigation active |
| `--color-accent` | Accent Mango |
| `--color-info` | Informations neutres |
| `--color-success` | Information vérifiée |
| `--color-confirmation` | Information à confirmer |
| `--color-error` | Erreur, échec ou action destructrice |
| `--color-focus` | Indicateur de focus clavier |

Les couleurs approuvées ne sont pas remplacées par des couleurs décoratives. Le vert principal, le mangue, le bleu horizon, le succès et la confirmation disposent de traitements sémantiques séparés.

### Typographie

- Corps : `system-ui`
- Titres : `system-ui`, avec les mêmes caractéristiques locales
- Échelle : 12, 14, 16, 18, 20, 24, 30 et 36 px
- Corps : hauteur de ligne 1.5
- Textes éditoriaux : hauteur de ligne jusqu’à 1.65
- Pas de fonte externe pour cette première phase

Manrope, Sora, Inter et DM Sans ont été évalués conceptuellement. Une pile système est privilégiée pour les performances réseau et la compatibilité locale. Cette décision peut être révisée si un test mesure un défaut de lisibilité important.

### Espacements

Une échelle 4 px est utilisée : 4, 8, 12, 16, 20, 24, 32, 40, 48 et 64 px.

### Rayons

- Petit : 8 px
- Moyen : 12 px
- Grand : 16 px
- Très grand : 20 px
- Statuts : 999 px

### Ombres

- Niveau 0 : aucune ombre
- Niveau 1 : carte légèrement élevée
- Niveau 2 : menu ou élément interactif
- Niveau 3 : modale ou toast

### Points de rupture

- 460 px : petit mobile
- 760 px : mobile/tablette
- 980 px : desktop compact
- 1280 px : grand écran

## Composants disponibles

Les composants suivants sont exportés depuis `apps/web/src/components/ui.tsx` :

### Actions

- `Button` : variants primary, secondary, ghost et danger ; tailles sm, md et lg ; états disabled et loading.
- `Tooltip` : information contextuelle uniquement complémentaire.
- `Navigation` : navigation horizontale accessible.
- `BottomNavigation` : navigation mobile persistante pour les routes publiques, visible sous 900 px.
- `Header` : enveloppe sémantique d’en-tête.
- `Dialog` : modale native contrôlée avec `showModal()`, fermeture par Escape et clic extérieur. Le navigateur gère le focus modal et le retour au déclencheur ; `onClose` est obligatoire.

### Champs

- `Field`
- `Input`
- `SearchInput`
- `Select`
- `Checkbox`
- `Radio`

`Field` associe automatiquement le libellé, l’identifiant du contrôle, l’aide via `aria-describedby` et l’erreur via `aria-invalid`.

### Contenu

- `Card`
- `Badge`
- `VerificationStatus`
- `ProgressIndicator`
- `EmptyState`
- `ErrorState`

### Retour utilisateur

- `Alert`
- `Toast`
- `Skeleton`

Les états doivent toujours comprendre une information textuelle. Les couleurs seule ne suffisent pas.

## Navigation

Le header public conserve la navigation horizontale sur desktop. Sous 900 px, les liens du header laissent place à la navigation basse persistante, avec les mêmes routes React Router et l’état actif courant.

## Accessibilité

- Cible interactive minimale : 48 px ; les actions compactes restent à 40 px uniquement dans les surfaces d’administration.
- Focus visible avec contour Mango à fort contraste.
- `Dialog` s’appuie sur `<dialog>.showModal()` pour la modalité, le focus et Escape.
- `prefers-reduced-motion` désactive les animations significatives.
- Les outils d’orientation utilisent `aria-live` pour les changements d’étape.
- Les erreurs utilisent `role="alert"` ou une association explicite au champ.
- Aucun élément interactif ne doit dépendre uniquement du survol.

## Thème sombre

Un thème sombre automatique est fourni via `prefers-color-scheme: dark`. Il réutilise une surface sombre, un vert clair et des fonds de statut assombris plutôt que d’inverser mécaniquement chaque couleur. Son intégration doit être vérifiée avec un navigateur réel avant un déploiement.

## Validation

### Contrastes calculés

- Encre `#17251F` sur crème `#F7F3EA` : 14.36:1.
- Vert Faso `#146C54` sur blanc : 6.36:1.
- Bleu horizon `#2F6F9F` sur blanc : 5.39:1.
- Succès `#146C54` sur fond succès `#EAF5F0` : 5.70:1.
- Confirmation `#7A4B00` sur fond mangue `#FFF4D8` : 6.77:1.
- Erreur `#B42318` sur fond rose `#FFF1EF` : 5.97:1.
- Sombre : succès 7.48:1, information 6.46:1, confirmation 8.64:1, erreur 8.13:1.
- Bordure de champ claire sur blanc : 4.48:1 ; en sombre sur surface : 5.14:1.

Les ratios ont été calculés sur les tokens utilisés. Ils ne remplacent pas un audit axe/Lighthouse sur les écrans complets.
