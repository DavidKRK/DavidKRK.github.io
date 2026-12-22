# Repository Guidance for AI Agents & Gemini CLI

Ce document centralise les règles d'intervention, prompts et consignes pour les agents IA actifs sur les dépôts de l'écosystème David KRK (Claude Agent, Gemini CLI, Perplexity, etc.).

---

## 1. Rôles et Responsabilités des Agents

- **Claude Agent (Anthropic) :** Crée des PRs automatiques sur les issues techniques complexes.
- **Gemini CLI :** Revue automatisée des PRs et triage planifié des issues.
- **Perplexity / Assistant Principal :** Orchestration globale, audits de sécurité, synchronisation multiplateforme et génération du classeur de traçabilité.

---

## 2. Règles Fondamentales des Dépôts

### Frontend (`DavidKRK/DavidKRK.github.io`)
- **Branche de production :** `gh-pages` (ne jamais assumer `main`).
- **Pipeline de build :** `npm run build` (valide le `manifest.json` et génère automatiquement `file_list.txt`).
- **Smoke Tests CI :** `npm run test:smoke` vérifie le code HTTP 200 et la structure HTML sur les 8 pages clés (`index`, `bio`, `music`, `event`, `news`, `contact`, `shop`, `stats`).
- **Contrôle des liens :** Vérification locale via **Lychee** (`.lychee-local.toml`). Aucun plugin Netlify externe obsolète.

### Backend (`DavidKRK/davidkrk-automation-backend`)
- **Branche de production :** `main`.
- 🔒 **Règle absolue :** Ne jamais committer directement sur `main`. Toujours créer une branche dédiée (`feat/`, `fix/`, `perf/`) et ouvrir une Pull Request.
- 🔒 **Sécurité AppSync :** Ne jamais ouvrir `StreamSession` ou `StreamDestination` en `publicApiKey` (réservé au groupe `admin`). Seul `ContentPost` est ouvert en lecture publique.
- 🔒 **Secrets :** Ne jamais exposer de tokens, clés API ou secrets dans les logs, issues, webhooks ou commits.

---

## 3. Workflow Failure Handling & Modèles Autorisés

- Démarrer systématiquement par l'analyse des logs d'échec GitHub Actions et le fichier de workflow concerné.
- Expliquer la cause racine avant de proposer une modification.
- Privilégier la modification la plus restreinte et sûre pour la production.
- Utiliser uniquement les modèles Gemini supportés. Le modèle de secours par défaut est `gemini-2.5-flash`.
- Si un modèle n'est pas supporté, basculer sur le modèle par défaut et consigner le repli dans les logs du workflow.
