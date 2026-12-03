# FasoGuide

FasoGuide est une application web de repérage des démarches administratives au Burkina Faso. Elle comprend une interface React/Vite, une API Next.js et une base PostgreSQL gérée avec Prisma.

## Architecture

- `apps/web` : interface citoyenne, servie par Vite sur le port `5173`.
- `apps/api` : API Next.js sur le port `3000`; les accès PostgreSQL passent par Prisma.
- `packages/shared` et `packages/rules` : types partagés et fonctions de règles.
- Les données publiques sont chargées depuis l’API ; aucune clé OpenAI n’est exposée au navigateur.

## Démarrage local

Installer les dépendances depuis la racine du dépôt :

```powershell
pnpm install
```

Configurer `apps/api/.env` avec une vraie URL PostgreSQL et un `SESSION_SECRET`. Le fichier `.env.example` contient uniquement des valeurs d’exemple : son URL de base locale doit être remplacée.

Pour activer l’IA, choisir `LLM_PROVIDER` et mettre la clé correspondante dans `LLM_API_KEY` du fichier local `apps/api/.env` : OpenRouter (`openai/gpt-4o-mini`), OpenAI (`gpt-4o-mini`) ou Groq (`llama-3.3-70b-versatile`). `LLM_BASE_URL` est facultatif pour une API compatible OpenAI avec OpenAI ou Groq. La clé reste côté API; ne jamais la mettre dans `apps/web` ou dans un fichier versionné. `OPENROUTER_SITE_URL` et `OPENROUTER_APP_NAME` servent aux en-têtes optionnels d’OpenRouter.

Dans un terminal :

```powershell
cd apps/api
npm run db:migrate
npm run db:seed
npm run dev
```

Dans un second terminal :

```powershell
cd apps/web
npm run dev
```

Ouvrir `http://localhost:5173`. Le front utilise `http://localhost:3000` par défaut; modifier `VITE_API_URL` dans `apps/web/.env` seulement si l’API écoute ailleurs.

## Données et limites actuelles

Le seed charge le catalogue de 10 démarches et leurs questions d’orientation, ainsi qu’un référentiel numérique de 12 arrondissements et 55 secteurs. La répartition des secteurs est marquée comme **à vérifier** : la référence enregistrée ne contient pas encore le document précis qui la confirme. Un secteur ne permet donc pas, à lui seul, de déterminer le service compétent.

Le seed ne fournit ni administrations vérifiées, ni règles d’orientation validées, ni pièces ou tarifs officiels. Les parcours enregistrent les réponses, mais ne déduisent pas une administration lorsqu’aucune règle validée n’existe. L’application doit alors l’indiquer au lieu d’inventer une réponse.

La page « Sources » ne présente que les sources associées à des enregistrements validés. Une liste de liens institutionnels n’est pas, à elle seule, une preuve qu’une information de l’application a été vérifiée.

## Assistant IA

L’API de l’assistant lit les démarches actives et les éventuels documents, frais ou documents de connaissance **validés et sourcés** dans PostgreSQL. Sans clé, elle reste en mode guide et ne donne pas de détails administratifs non vérifiés. Avec une clé valide, OpenAI ou OpenRouter est appelé côté serveur; les réponses factuelles doivent citer les sources autorisées par la base. Si le fournisseur est indisponible, l’API bascule explicitement en mode guide et le signale dans la réponse.

Les messages envoyés en mode IA sont transmis au fournisseur configuré. Ne pas saisir de données personnelles sensibles. La recherche vectorielle/embeddings n’est pas actuellement implémentée.

## Commandes de validation

```powershell
cd apps/web
npm run build
```

```powershell
cd apps/api
npm run build
```

Depuis la racine, `pnpm test` exécute les tests Vitest existants.
