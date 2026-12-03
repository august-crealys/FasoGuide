# FasoGuide — structure du projet (React + Vite / Next.js + Prisma)

> État : **structure, schéma de données et seed territorial**. Le code applicatif reste à écrire (voir phases).
> Schéma Prisma : validé avec le validateur WASM (aucune erreur de modèle). Il cible **Prisma 6** (`url` dans le datasource) ; Prisma 7 exige `prisma.config.ts` + adaptateur. Épinglez `prisma@6` et `@prisma/client@6`, puis lancez `prisma validate` et la première migration sur votre machine (non testées ici : pas d'accès aux moteurs Prisma).

## 1. Arborescence

```
FasoGuide/
├─ pnpm-workspace.yaml · package.json · .env.example
├─ packages/
│  ├─ shared/            types, enums, schémas Zod (communs web + api)
│  └─ rules/             moteur de règles PUR (aucune dépendance IO) + tests
│     ├─ src/evaluate.ts     conditions JSON → service/administration | "À confirmer"
│     └─ src/__tests__/      un test par règle validée (secteur 23 → arr. 5, etc.)
├─ apps/
│  ├─ web/               Vite + React + TS + Tailwind (PWA)
│  │  └─ src/
│  │     ├─ routes/      Home, Demarches, DemarcheFiche, Orientation, Resultat,
│  │     │               Assistant, Annuaire, ServiceFiche, Sources, Aide
│  │     ├─ admin/       (chargé en lazy : n'alourdit pas le site citoyen)
│  │     │  ├─ Login, Dashboard
│  │     │  ├─ Procedures, Rules, Documents, Fees
│  │     │  ├─ Administrations, Sectors, Aliases
│  │     │  ├─ Sources, Translations, KnowledgeDocs
│  │     │  ├─ Revisions (file de validation), Reports, Users, Audit
│  │     │  └─ editor/RichTextEditor.tsx   (éditeur de blocs type WordPress)
│  │     ├─ components/  ui, layout, assistant, accessibility, maps
│  │     └─ lib/         api.ts, i18n.ts, offline.ts, session.ts
│  └─ api/               Next.js (App Router) = API uniquement, pas de pages
│     ├─ app/api/
│     │  ├─ public/   procedures, procedures/[slug], orientation (POST),
│     │  │            administrations, sectors/search, assistant (POST), reports (POST)
│     │  ├─ auth/     login, logout, me
│     │  └─ admin/    procedures, rules, documents, fees, administrations, sectors,
│     │               aliases, sources, translations, content-blocks, knowledge,
│     │               revisions (+ /approve /reject /restore), users, audit, stats
│     ├─ src/
│     │  ├─ policies/rbac.ts      LA matrice de permissions (voir §3)
│     │  ├─ services/             logique métier, appelée par les routes
│     │  ├─ ai/                   intent.ts, rag.ts, orchestrator.ts, guardrails.ts
│     │  ├─ validation/           schémas Zod des entrées
│     │  └─ lib/                  prisma.ts, session.ts, sanitize.ts, ratelimit.ts
│     └─ prisma/  schema.prisma · seed.ts · migrations/ · sql/pgvector.sql
```

## 2. Principes d'architecture

- **Moteur de règles = source de vérité.** `packages/rules` est exécuté par l'API (autoritaire) et peut l'être côté web pour le hors-ligne. L'IA ne décide jamais de la compétence.
- **IA** : le LLM extrait l'intention et les champs ; le moteur décide ; le RAG (pgvector, documents `VALIDATED` uniquement) apporte les sources ; le LLM reformule. Sans source validée : « Je ne dispose pas encore d'une information officiellement vérifiée… ».
- **RLS Supabase remplacée** par une couche de politiques (`policies/rbac.ts`) appelée par chaque service, avec tests. Prisma ne fait pas de RLS ; si vous voulez une seconde barrière, on peut ajouter des politiques Postgres.
- **Auth** : e-mail + mot de passe hashé (argon2), cookie `httpOnly` + `SameSite`, protection CSRF, CORS limité à `WEB_ORIGIN`, limitation de débit sur `/assistant` et `/auth/login`.
- **Base** : PostgreSQL (Neon, Supabase-comme-hébergeur, ou autre) + extension `pgvector`.

## 3. Permissions (à tester une par une)

| Action | Super admin | Admin arrondissement | Admin service | Contributeur |
|---|---|---|---|---|
| Lire les données communes | oui | oui | oui | oui |
| Modifier son périmètre | oui | son arrondissement | son administration | non (propose) |
| Valider (→ VALIDATED) | oui | son périmètre | son administration | non |
| Gérer comptes, sources, langues | oui | non | non | non |
| Voir journal d'audit | tout | son périmètre | son périmètre | non |

## 4. Panel admin et éditeur « bloc-notes WordPress »

- **Éditeur** : TipTap (ProseMirror) — titres, listes, citations, tableaux, liens, images, blocs « Attention » / « À confirmer ». Stockage en JSON (`bodyJson`) + HTML **assaini côté serveur** (`bodyHtml`).
- **Ce que l'éditeur sert à écrire** : explications, conditions, étapes, aide, documents de la base RAG (`ContentBlock`, `KnowledgeDocument`), par langue.
- **Ce qu'il ne remplace pas** : règles de compétence, pièces, tarifs, horaires et adresses restent des **champs structurés** (sinon le moteur ne peut pas les exploiter). Le texte libre n'est jamais lu comme une règle.
- **Workflow** : un contributeur modifie → création d'une `Revision` (avant/après) → un responsable approuve ou rejette avec commentaire → l'entité passe `VALIDATED`, `lastVerifiedAt` est mis à jour, une ligne d'`AuditLog` est écrite. Une ancienne révision peut être restaurée.
- **Statuts** : DRAFT → TO_VERIFY → PENDING → VALIDATED → TO_UPDATE → ARCHIVED. Le site public n'affiche comme « officiel » que `VALIDATED` avec une source.
- **Alerte d'obsolescence** : tâche planifiée qui passe en `TO_UPDATE` ce qui n'a pas été vérifié depuis N jours.
- **Signalements** : `Report` public → file dans l'admin de l'administration concernée.

## 5. Mise en route

L'API utilise PostgreSQL via `apps/api/.env`. Depuis deux terminaux :

```powershell
# Terminal 1 — API et base
cd apps/api
npm run db:migrate
npm run db:seed
npm run dev

# Terminal 2 — interface
cd apps/web
npm run dev
```

Ouvrir http://localhost:5173 ; l'API écoute sur http://localhost:3000.
Le seed charge le référentiel territorial et les démarches/questions de navigation.
Les règles de compétence, administrations, pièces et tarifs ne sont pas inventés : ils doivent être saisis avec une source puis validés.

L'assistant fonctionne en mode guide sans clé. Pour activer les réponses génératives, définir `LLM_API_KEY` dans `apps/api/.env` et, si nécessaire, `LLM_MODEL` (par défaut `gpt-4o-mini`), puis redémarrer l'API. Les questions envoyées en mode génératif sont transmises à l'API OpenAI ; ne pas y saisir de données personnelles sensibles.

`sql/pgvector.sql` : `CREATE EXTENSION vector; ALTER TABLE "KnowledgeDocument" ADD COLUMN embedding vector(1536);`

## 6. Phases

1. Monorepo, Prisma, migrations, seed territorial, auth + RBAC + tests.
2. API publique + moteur de règles + portage du front v5 vers Vite/React.
3. Panel admin : CRUD structurés, révisions, audit, sources.
4. Éditeur TipTap, blocs de contenu, traductions fr/mo/di avec statuts.
5. Assistant : intention, RAG, garde-fous, citations.
6. PWA hors ligne, accessibilité WCAG 2.2 AA, tests de charge faible connexion.
7. Saisie des données réelles **avec sources** (aucune donnée de démonstration en production).

## 7. Commissariat le plus proche (légalisation de copie conforme et autres)

- **Position** : demandée seulement après un clic (`navigator.geolocation`), jamais au chargement. **Elle n'est pas envoyée au serveur** : l'API publie la liste des commissariats (`GET /api/public/commissariats`) et le tri par distance se fait dans le navigateur (`packages/shared/src/geo.ts`, testé). Cela protège la vie privée et fonctionne hors ligne avec la liste en cache.
- **Données** : un commissariat n'apparaît que s'il a des coordonnées valides (rectangle du Burkina) et une ligne `ServiceOffering` (`LEGALISATION_ORDINAIRE`…) non brouillon/archivée. Badge « Vérifié » seulement si l'administration **et** l'offre sont `VALIDATED` ; sinon « À confirmer ».
- **Distance** : à vol d'oiseau, affichée comme telle ; lien « Itinéraire » vers l'application de cartes de l'utilisateur.
- **Repli** : si la position est refusée, indisponible ou en délai dépassé → choix manuel du secteur/arrondissement (hook `apps/web/src/lib/useNearest.ts` renvoie la raison).
- **Légalisation spéciale** : procédure distincte (code `LEGALISATION_SPECIALE`) ; ne pas lui appliquer la logique « plus proche commissariat » sans preuve.
- **Aucun commissariat n'est fourni dans le seed** : à saisir dans l'admin avec source (Police nationale, relevé terrain) ou à importer depuis OpenStreetMap en statut `IMPORTED` (licence ODbL, attribution requise), puis à valider.

## 8. Tests (exécutés)

`pnpm test` → moteur de règles, géolocalisation, matrice de permissions.

## 9. Authentification et flux de modification

- **Session** : jeton signé HMAC-SHA256 (8 h) dans un cookie `httpOnly`, `Secure` en production, `SameSite=Lax`. Hébergez web et API sur le même domaine racine (ex. `app.` / `api.`) pour que le cookie circule. Mots de passe : scrypt (N=2^15), minimum 10 caractères.
- **Connexion** : 5 essais / 15 min par IP+e-mail (limiteur en mémoire : à remplacer par Redis/table en serverless), message unique « identifiants incorrects », temps de réponse équalisé, journal de connexion.
- **CSRF** : toute écriture exige l'en-tête `Origin` = `WEB_ORIGIN`.
- **Écriture d'une administration** (`PATCH /api/admin/administrations/:id`) : champs validés par Zod en mode strict (le **statut est refusé** dans le patch). Éditeur du périmètre → appliqué, statut `TO_VERIFY`, audit. Contributeur → `Revision` en attente (202).
- **Validation** : `POST …/:id/validate` (droit `validate` dans le périmètre) → `VALIDATED` + date de vérification. `POST /api/admin/revisions/:id` `{decision, comment}` : approuver applique le patch (re-validé) et passe en `VALIDATED` ; rejeter exige un commentaire ; on ne valide pas sa propre proposition.
- **Reste à brancher** : mêmes flux pour règles, pièces, tarifs, offres de service, blocs de contenu ; restauration d'une ancienne révision ; création/désactivation de comptes.
