# Audit global sécurité, dépendances et qualité — 2026-12-08

## Contexte et périmètre

Audit réalisé sur le dépôt `DavidKRK.github.io` avec focus demandé sur : sécurité, dépendances (dont propositions Dependabot), performances, accessibilité, SEO, mobile, qualité du code, tests et déploiement.

Conformément à la demande de l’issue, ce livrable ne modifie pas le code applicatif et documente :
- problèmes vérifiés (preuve technique directe),
- hypothèses (indices sans confirmation complète),
- éléments non vérifiables dans ce contexte d’exécution.

## Méthodologie

- Revue statique des workflows, pages HTML/CSS/JS, fonctions Netlify et configuration dépendances.
- Vérifications locales :
  - `npm ci`
  - `npm audit --json`
  - `npm run typecheck`
  - `npm run build`
  - `npm test`
- Vérifications GitHub Actions via API (runs/workflows récents).

## Résultats des validations exécutées

- `npm audit` : 0 vulnérabilité (prod/dev).
- `npm ci` : OK.
- `npm run typecheck` : OK.
- `npm run build` : OK (validation JSON du manifest).
- `npm test` : OK (même validation JSON du manifest).

## Constat principal par domaine

### 1) Sécurité

#### S1 — Politique CSP affaiblie par `unsafe-inline` (Vérifié)
- Priorité : Haute
- Fichiers : `index.html:5`, `bio.html:5`, `music.html:5`, `event.html:5`, `contact.html:5`, `shop.html:5`
- Preuve : `script-src 'unsafe-inline'` et `style-src 'unsafe-inline'` dans les meta CSP.
- Impact : surface XSS plus large en cas d’injection HTML/JS.
- Proposition : migrer progressivement vers CSP nonce/hash (`script-src 'self' 'nonce-...'`) et retirer `unsafe-inline` après extraction des scripts inline.

#### S2 — Endpoint CSP report non implémenté (Vérifié)
- Priorité : Moyenne
- Fichiers : mêmes pages CSP (`report-uri /csp-report`), absence de route correspondante dans le dépôt.
- Preuve : recherche globale de `csp-report` sans implémentation serveur.
- Impact : pertes de signaux de violation CSP (monitoring incomplet).
- Proposition : soit implémenter `/csp-report` côté backend, soit retirer `report-uri` pour éviter un faux sentiment de couverture.

#### S3 — Épinglage GitHub Actions incomplet (Vérifié)
- Priorité : Haute
- Fichiers : `.github/workflows/deploy.yml:27,42,45,62`, `.github/workflows/maintenance.yml:183`, `.github/workflows/security.yml:43,51`, `.github/workflows/codeql.yml:72,101`
- Preuve : 56 usages `uses:` détectés, 46 épinglés par SHA, 10 encore en tags/version.
- Impact : risque supply-chain (retag ou compromission amont).
- Proposition : épingler tous les `uses:` critiques par SHA, avec commentaire de version lisible.

#### S4 — Double pipeline CodeQL en parallèle (Vérifié)
- Priorité : Moyenne
- Fichiers : `.github/workflows/codeql.yml:14-21`, `.github/workflows/security.yml:3-10,23-53`
- Preuve : deux workflows distincts exécutent CodeQL.
- Impact : coût CI, duplication de bruit d’alertes, maintenance plus lourde.
- Proposition : fusionner ou clarifier les rôles (ex: `codeql.yml` unique + `security.yml` dédié Gitleaks).

#### S5 — Contrôle d’accès stats côté front (Vérifié)
- Priorité : Moyenne
- Fichiers : `stats.html:154`, `stats.html:299-315`, `netlify/functions/stats.mts:66-102`
- Preuve : endpoint API public, auth par mot de passe + token HMAC expirant 15 min.
- Impact : modèle acceptable pour petit site privé, mais exposé aux attaques par force brute si mot de passe faible.
- Proposition : ajouter journalisation des échecs + seuil de blocage/alerte côté Netlify; renforcer politique de secret (`STATS_PASSWORD` long et rotatif).

### 2) Dépendances et Dependabot

#### D1 — Dépendances npm sans vulnérabilité connue à cet instant (Vérifié)
- Priorité : Information
- Fichiers : `package.json`, `package-lock.json`
- Preuve : `npm audit --json` retourne 0 vulnérabilité.
- Impact : bon état instantané, à revalider en continu.
- Proposition : conserver scan automatique + revue PR dépendances.

#### D2 — Flux Dependabot actif, majors npm ignorées (Vérifié)
- Priorité : Moyenne
- Fichiers : `.github/dependabot.yml:17-34`
- Preuve : updates hebdomadaires npm/actions, `ignore` des mises à jour majeures.
- Impact : réduit le risque de régression brutale, mais augmente le risque de dette de versions majeures.
- Proposition : planifier une fenêtre trimestrielle dédiée aux upgrades majeurs (lot séparé + tests renforcés).

#### D3 — Propositions Dependabot : aucune PR ouverte, mises à jour récentes fusionnées (Vérifié partiel)
- Priorité : Information
- Preuve : recherche PR Dependabot ouverte = 0; PR récentes observées fusionnées (`#404 terser`, `#405 softprops/action-gh-release`) dans les résultats API.
- Impact : pas de backlog Dependabot ouvert au moment de l’audit.
- Proposition : conserver la cadence hebdomadaire et la revue manuelle avant merge.

### 3) Performances

#### P1 — Actifs audio lourds dans le dépôt (Vérifié)
- Priorité : Haute
- Fichiers : `assets/music/`, `assets/player/audio/`
- Preuve : taille locale mesurée ~87M + ~102M.
- Impact : clone plus lourd, artefacts/pages builds plus coûteux, latence CI/CD.
- Proposition : externaliser les médias lourds (CDN/stockage objet) ou stratégie LFS + distribution statique dédiée.

#### P2 — Seuils Lighthouse présents mais partiellement permissifs (Vérifié)
- Priorité : Moyenne
- Fichiers : `.lighthouserc-pr.json:6-30`, `.lighthouserc.json:6-27`
- Preuve : SEO en `error`, plusieurs audits perf/access en `warn`.
- Impact : dérives perf peuvent passer sans bloquer la PR.
- Proposition : promouvoir certains `warn` critiques (`uses-optimized-images`, `unused-javascript`) en `error` sur pages prioritaires.

### 4) Accessibilité

#### A1 — Des progrès déjà documentés, mais dette résiduelle à suivre (Vérifié)
- Priorité : Moyenne
- Fichiers : `docs/audit-performance-accessibilite-2026-12-02.md`
- Preuve : audit existant recense notamment formulaires sans labels (contact) et points YouTube.
- Impact : risques WCAG récurrents si corrections partielles ou régressions.
- Proposition : transformer les points P1/P2 du doc accessibilité en tickets actionnables avec critères de recette.

### 5) SEO

#### SEO1 — Fondations SEO présentes (Vérifié)
- Priorité : Information
- Fichiers : `robots.txt:1-4`, `sitemap.xml:1-24`, `CNAME:1`, canoniques sur pages principales.
- Preuve : robots + sitemap + domaine canonique `www`.
- Impact : base saine pour indexation.
- Proposition : conserver synchronisation sitemap/pages à chaque ajout de page publique.

#### SEO2 — Audit SEO/mobile déjà produit, actions restantes (Vérifié)
- Priorité : Moyenne
- Fichiers : `docs/audit-seo-mobile-2026-12-01.md`
- Preuve : document couvre anomalies/hypothèses et priorisation P1/P2/P3.
- Impact : risques SEO déjà identifiés, dépendants de la mise en œuvre.
- Proposition : clôturer chaque item P1/P2 avec PR dédiée et mesure Lighthouse/Search Console.

### 6) Affichage mobile

#### M1 — Conformité mobile partielle déjà vérifiée, couverture à étendre (Vérifié)
- Priorité : Moyenne
- Fichiers : `docs/audit-seo-mobile-2026-12-01.md`, `.github/workflows/lighthouse.yml:42-64`
- Preuve : tests mobiles sur un sous-ensemble de pages + Lighthouse limité à certaines URL.
- Impact : risques de régression non couverts sur pages hors panel.
- Proposition : inclure `event.html`, `news.html`, `shop.html` dans le panel Lighthouse PR/prod.

### 7) Qualité du code

#### Q1 — Scripts de test/build trop minimaux pour capter des régressions fonctionnelles (Vérifié)
- Priorité : Haute
- Fichiers : `package.json:6-13`
- Preuve : `build`/`test` exécutent uniquement un parse JSON de `manifest.json`.
- Impact : faible capacité de détection des régressions front, SEO, a11y, sécurité logique.
- Proposition : ajouter progressivement des checks ciblés existants (lint HTML/JS, tests unitaires JS utilitaires, smoke tests navigation).

### 8) Tests

#### T1 — Couverture CI existante mais hétérogène (Vérifié)
- Priorité : Moyenne
- Fichiers : `.github/workflows/build-check.yml`, `deploy.yml`, `link-check-pr.yml`, `lighthouse.yml`, `security.yml`
- Preuve : bonne diversité de workflows, mais tests applicatifs unitaires/e2e absents.
- Impact : qualité principalement surveillée par checks structurels/outillage, moins par comportement utilisateur.
- Proposition : introduire tests comportementaux minimaux sur pages critiques (home/music/contact).

### 9) Déploiement

#### DEP1 — Déploiement GitHub Pages cohérent et stable (Vérifié)
- Priorité : Information
- Fichiers : `.github/workflows/deploy.yml:3-62`, `CNAME:1`
- Preuve : pipeline build+typecheck+artifact+deploy, branche `gh-pages`.
- Impact : flux de publication clair.
- Proposition : conserver, puis renforcer seulement la sécurité supply-chain (épinglage SHA complet).

## Hypothèses (à confirmer)

- H1 : certains workflows Gemini peuvent générer du bruit opérationnel (multiples runs `issue_comment` souvent `skipped`) ; impact coût/observabilité à confirmer par métriques d’usage.
- H2 : la politique CSP actuelle pourrait casser des intégrations externes si durcie brutalement ; migration incrémentale recommandée avec mode report-only.
- H3 : externalisation des médias audio peut modifier l’expérience utilisateur selon CDN/région ; test A/B recommandé avant bascule globale.

## Non vérifiable dans ce contexte

- Alertes GitHub Code Scanning et Secret Scanning : API renvoie `403 Resource not accessible by integration` (droits insuffisants côté intégration utilisée ici).
- Historique git complet local : clone partiel (historique limité), empêchant une revue exhaustive des anciens commits dépendances.
- Audit Ruby sécurité automatisé (`bundle audit`) : `bundle` non disponible dans cet environnement.

## Synthèse

Le dépôt présente une base mature d’automatisation (déploiement, sécurité, Lighthouse, contrôle de liens), avec un état dépendances npm sain au moment de l’audit et aucune PR Dependabot ouverte. Les priorités à plus fort impact sont :
1. durcir la chaîne CI/CD (épinglage SHA complet des actions),
2. renforcer la CSP pour réduire le risque XSS,
3. augmenter la capacité de détection des régressions (tests/build trop légers),
4. réduire le poids des médias versionnés pour stabiliser performance et opérations.

## Plan d’actions priorisé

### P1 (immédiat)
- Épingler toutes les GitHub Actions par SHA dans les workflows non encore pinés.
- Définir plan de migration CSP sans `unsafe-inline` (nonce/hash + sortie progressive des scripts inline).
- Renforcer la baseline qualité en ajoutant au moins un contrôle comportemental automatisé (au-delà de `manifest.json`).

### P2 (court terme)
- Étendre la couverture Lighthouse aux pages publiques non auditées en PR.
- Réduire les médias lourds dans le repo (stratégie CDN/LFS).
- Mettre en place revue trimestrielle des upgrades majeurs ignorés par Dependabot.

### P3 (moyen terme)
- Rationaliser les scans CodeQL (éviter doublons inutiles).
- Instrumenter la supervision des endpoints stats (échecs auth, alerting).
- Mesurer et réduire le bruit des workflows d’assistants IA déclenchés sur commentaires.
