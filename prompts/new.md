# FASOGUIDE — PHASE 3 : REFONTE COMPLÈTE DES AUTRES ÉCRANS

La page d'accueil de FasoGuide a été refondue avec succès dans la direction artistique FasoPulse.

Elle constitue désormais la référence visuelle et UX de l'application.

Nous devons maintenant appliquer cette identité à toutes les autres pages.

## 1. TON OBJECTIF

Agis comme un Senior Product Designer, Directeur Artistique Digital, Expert UI/UX et Senior Frontend Engineer.

Tu dois harmoniser l'ensemble de l'application avec la nouvelle page d'accueil, sans donner à toutes les pages exactement la même composition.

Chaque écran doit avoir une expérience adaptée à sa fonction.

## 2. RÉFÉRENCE OBLIGATOIRE

Avant toute modification :

- Inspecte la nouvelle page d'accueil.
- Analyse ses couleurs, typographies, espacements et composants.
- Identifie sa structure responsive.
- Identifie les composants partagés.
- Consulte `styles.css`, `ui.tsx` et `docs/design-system.md`.

La page d'accueil est la référence visuelle.

Respecte strictement la marque FasoGuide et la direction artistique FasoPulse.

## 3. PAGES À REDESSINER

### A. Liste des démarches
Créer une expérience claire permettant de :
- Rechercher une démarche.
- Parcourir les catégories.
- Filtrer et trier les résultats.
- Identifier rapidement les démarches disponibles.
- Accéder aux détails d'une démarche.
- Comprendre les informations importantes sans ouvrir chaque fiche.

### B. Détail d'une démarche
Concevoir une présentation structurée avec, selon les données disponibles :
- Titre et description.
- Conditions d'éligibilité.
- Documents nécessaires.
- Étapes à suivre.
- Coût et délais.
- Lieu ou organisme compétent.
- Sources et date de vérification.
- Boutons d'action pertinents.

La hiérarchie doit permettre à un citoyen de comprendre rapidement ce qu'il doit faire.

### C. Assistant FasoGuide
Créer une expérience conversationnelle moderne :
- Interface de discussion claire.
- Champ de saisie agréable.
- Suggestions de questions.
- Affichage lisible des réponses.
- Sources et références visibles.
- États de chargement et d'erreur.
- Adaptation mobile particulièrement soignée.

Ne transforme pas l'assistant en simple chatbot décoratif. Préserve son fonctionnement réel.

### D. Annuaire
Prévoir :
- Recherche d'organismes et de services.
- Catégories.
- Fiches détaillées.
- Coordonnées et informations disponibles.
- Accès rapide aux informations pratiques.

### E. Profil et paramètres
Harmoniser :
- Informations du compte.
- Préférences.
- Paramètres disponibles.
- Actions liées au compte.

### F. Administration
Si l'administration fait partie du périmètre actuel, harmonise son interface en conservant les besoins spécifiques des utilisateurs administrateurs. Ne lui impose pas la navigation publique.

## 4. PRINCIPES DE DESIGN

- Mobile-first.
- Cohérence avec la page d'accueil.
- Hiérarchie visuelle forte.
- Navigation intuitive.
- Interfaces épurées mais suffisamment informatives.
- Cartes et composants cohérents.
- Micro-interactions utiles.
- Accessibilité WCAG 2.2 AA.
- Adaptation aux petits écrans et aux connexions limitées.

Évite les répétitions inutiles, les cartes systématiques pour chaque information et les interfaces génériques.

## 5. CONTRAINTES TECHNIQUES

- Préserve les API existantes.
- Préserve React Router et les routes.
- Préserve la logique métier.
- Préserve les fonctionnalités existantes.
- Réutilise le Design System.
- Ne crée pas de données fictives pour remplacer les données réelles.
- Ne supprime pas les fonctionnalités dont le design est encore ancien.
- N'ajoute aucune dépendance sans justification.
- Corrige les défauts critiques d'accessibilité lorsqu'ils sont rencontrés.

Si une API est indisponible, conserve une gestion correcte des états de chargement, d'erreur et de données vides.

## 6. MÉTHODE DE TRAVAIL

Travaille par groupes de pages cohérents :

1. Liste et détail des démarches.
2. Assistant.
3. Annuaire.
4. Profil et paramètres.
5. Administration, si concernée.

Pour chaque groupe :
- Inspecte les fichiers et fonctionnalités.
- Implémente la refonte.
- Vérifie les interactions.
- Vérifie le responsive.
- Lance les vérifications techniques disponibles.
- Documente les changements.

Tu es autorisé à modifier les fichiers nécessaires dans le périmètre de la refonte.

Ne réécris pas toute l'architecture.

## 7. RAPPORT FINAL

À la fin, présente :
- Les pages redessinées.
- Les composants créés ou réutilisés.
- Les fichiers modifiés.
- Les fonctionnalités conservées.
- Les résultats des builds et tests réellement exécutés.
- Les problèmes restant à résoudre.
- Les pages qui nécessitent encore une validation avec l'API réelle.

Commence par le groupe « Liste et détail des démarches », puis poursuis avec les autres groupes sans attendre une validation intermédiaire, sauf si tu rencontres un blocage technique ou fonctionnel majeur.

L'objectif est d'obtenir une application FasoGuide homogène, fonctionnelle et prête pour une validation globale.