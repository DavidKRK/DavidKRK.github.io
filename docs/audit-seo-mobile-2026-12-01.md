# Audit du référencement (SEO) et de l’affichage mobile

Date: 2026-12-01
Périmètre: pages HTML publiques (`index`, `bio`, `music`, `event`, `news`, `contact`, `shop`, redirection `actualites`) + styles partagés + scripts feed vidéos.

## Méthodologie
- Vérifications statiques: lecture du code source (HTML/CSS/JS), `robots.txt`, `sitemap.xml`, config Lighthouse CI.
- Vérifications dynamiques locales: serveur HTTP local + contrôle viewport mobile (390x844) sur `index`, `news`, `music`.
- Distinction explicite entre:
  - Problèmes vérifiés (preuve technique directe)
  - Hypothèses (plausibles, non confirmées par mesure outillée complète)

## Problèmes vérifiés

### 1) Métadonnées sociales et canoniques incomplètes sur plusieurs pages
- Priorité: Haute
- Fichiers concernés:
  - `news.html`
  - `event.html`
  - `shop.html`
- Preuves:
  - `news.html` ne contient ni canonical, ni `og:url`, ni `twitter:card` dans l’entête ([news.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/news.html:4), [news.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/news.html:16)).
  - `event.html` ne contient pas de canonical ([event.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/event.html:7)).
  - `shop.html` ne contient pas de canonical ([shop.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/shop.html:7)).
- Impact:
  - Partage social potentiellement incomplet/incohérent (aperçus moins riches).
  - Canonicalisation inégale entre pages, ce qui peut diluer les signaux SEO.
- Proposition de correction:
  - Ajouter `link rel="canonical"` sur `news`, `event`, `shop`.
  - Ajouter Open Graph/Twitter minimaux sur `news` (`og:type`, `og:url`, `og:title`, `og:description`, `og:image`, `twitter:card`, etc.).

### 2) Incohérence de domaine entre canonical/sitemap (`www`) et OG/Twitter (`sans www`)
- Priorité: Haute
- Fichiers concernés:
  - `index.html`, `bio.html`, `contact.html`, `event.html`, `shop.html`
  - `robots.txt`, `sitemap.xml`, `CNAME`
- Preuves:
  - Canonical homepage en `https://www.davidkrk.com/` ([index.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/index.html:11)).
  - `og:url` homepage en `https://davidkrk.com/` ([index.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/index.html:15)).
  - Même schéma sur `bio`, `contact`, `event`, `shop` ([bio.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/bio.html:12), [bio.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/bio.html:16), [contact.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/contact.html:12), [contact.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/contact.html:14), [event.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/event.html:13), [shop.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/shop.html:13)).
  - Le site déclare `www` comme domaine principal dans `CNAME` et `robots/sitemap` ([CNAME](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/CNAME:1), [robots.txt](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/robots.txt:4), [sitemap.xml](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/sitemap.xml:3)).
- Impact:
  - Signaux d’URL canonique et sociale non alignés, risque de consolidation SEO moins nette.
- Proposition de correction:
  - Standardiser toutes les URL metadata sur `https://www.davidkrk.com`.

### 3) Attribut `lang` HTML fixé à `en` sur des pages à contenu multilingue/francophone par défaut
- Priorité: Moyenne
- Fichiers concernés:
  - `index.html`, `bio.html`, `contact.html`, `event.html`, `music.html`, `news.html`, `shop.html`
- Preuves:
  - `<html lang="en">` présent sur ces pages (exemples: [index.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/index.html:2), [bio.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/bio.html:2), [news.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/news.html:2)).
  - Une partie importante du contenu et des métadonnées est en français (ex.: description FR sur homepage [index.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/index.html:8)).
- Impact:
  - Signal linguistique imprécis pour moteurs de recherche et technologies d’assistance.
- Proposition de correction:
  - Définir une langue par défaut alignée sur la version réellement affichée au chargement.
  - Option plus robuste: pages par locale + `hreflang`.

### 4) Miniatures YouTube sans texte alternatif dans la section musique
- Priorité: Moyenne
- Fichiers concernés:
  - `music.html`
- Preuves:
  - Miniatures avec `alt=""` dans le HTML rendu de la grille ([music.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/music.html:189)).
  - Contrôle local mobile: 6 images/6 avec `alt` vide sur `music.html`.
- Impact:
  - Opportunité SEO image et accessibilité réduite (même si le titre adjacent apporte du contexte visuel).
- Proposition de correction:
  - Utiliser un `alt` descriptif basé sur le titre vidéo (ou marquer explicitement décoratif si intentionnel et redondance maîtrisée).

### 5) `actualites.html` en redirection méta sans directives explicites `noindex`
- Priorité: Faible à Moyenne
- Fichiers concernés:
  - `actualites.html`
- Preuves:
  - Redirection via `meta http-equiv="refresh"` ([actualites.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/actualites.html:8)).
  - Pas de `meta name="robots"` sur cette page ([actualites.html](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/actualites.html:1)).
- Impact:
  - Risque d’indexation non souhaitée d’une page de transition selon comportements crawler.
- Proposition de correction:
  - Ajouter `noindex,follow` sur `actualites.html` ou remplacer par redirection HTTP 301 côté plateforme.

## Affichage mobile: constats vérifiés

### 6) Pas de débordement horizontal constaté sur les pages testées
- Priorité: Information (point conforme)
- Fichiers concernés:
  - `assets/css/style.css`, `assets/css/news-feed.css`
- Preuves:
  - Contrôle local sur `index`, `news`, `music` en 390px de large: `scrollWidth == clientWidth`.
  - Règles CSS favorables: `overflow-x: hidden` global ([style.css](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/assets/css/style.css:234)), grille news responsive ([news-feed.css](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/assets/css/news-feed.css:7)).
- Impact:
  - Pas d’anomalie bloquante détectée sur ce point précis.
- Proposition:
  - Conserver cette base et compléter par test Lighthouse mobile régulier sur plus de pages.

### 7) Tailles minimales tactiles conformes sur navigation principale
- Priorité: Information (point conforme)
- Fichiers concernés:
  - `assets/css/style.css`
- Preuves:
  - Liens header et boutons langue définis avec `min-height/min-width` à 44px+ ([style.css](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/assets/css/style.css:285), [style.css](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/assets/css/style.css:519), [style.css](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/assets/css/style.css:573)).
- Impact:
  - Meilleure utilisabilité mobile (touch targets).
- Proposition:
  - Maintenir cette contrainte sur tout nouveau composant interactif.

## Hypothèses (non confirmées par mesure complète)

### H1) Performance mobile possiblement dégradée selon la page (ressources externes, image de fond, widgets)
- Priorité: Moyenne
- Fichiers concernés:
  - `assets/css/style.css`, pages avec scripts/widgets externes
- Indices:
  - Fond plein écran appliqué globalement ([style.css](/home/runner/work/DavidKRK.github.io/DavidKRK.github.io/assets/css/style.css:241)).
  - Dépendances externes fonts/icons/widgets sur plusieurs pages.
- Pourquoi c’est une hypothèse:
  - Aucune mesure Core Web Vitals complète (LCP/INP/CLS) n’a été exécutée dans cet audit local.
- Vérification recommandée:
  - Exécuter Lighthouse mobile sur toutes les pages majeures et suivre les métriques par page.

### H2) Internationalisation SEO incomplète (`hreflang`, URL dédiées par langue)
- Priorité: Moyenne
- Fichiers concernés:
  - Pages multilingues principales
- Indices:
  - Changement de langue côté client (JS) sans URL locale dédiée.
- Pourquoi c’est une hypothèse:
  - Peut être acceptable selon la stratégie cible; pas bloquant si l’objectif principal est une seule version indexée.
- Vérification recommandée:
  - Définir la stratégie SEO internationale (marchés prioritaires, langues à indexer distinctement).

## Vérifications non réalisées
- Audit Lighthouse mobile complet page par page (scores détaillés par URL).
- Validation Search Console (couverture d’indexation, canonicals choisis par Google).
- Mesure réelle sur appareils physiques iOS/Android (seulement test navigateur local).
- Analyse des backlinks/cannibalisation sémantique hors dépôt.

## Synthèse
Le site dispose déjà de bases SEO utiles (`robots.txt`, `sitemap.xml`, pages principales indexables, workflow Lighthouse), et l’affichage mobile testé localement ne montre pas de débordement horizontal ni de problèmes de cibles tactiles. Les écarts prioritaires concernent surtout l’harmonisation des métadonnées (canonical/OG/Twitter) et la cohérence de domaine (`www` vs non-`www`), qui influencent directement la consolidation des signaux SEO.

## Actions recommandées par priorité

### P1 (à traiter en premier)
- Harmoniser toutes les URL metadata en `https://www.davidkrk.com`.
- Ajouter canonical manquant sur `news`, `event`, `shop`.
- Ajouter bloc Open Graph/Twitter complet sur `news`.

### P2
- Clarifier la langue par défaut (`lang`) et la stratégie multilingue SEO (`hreflang` si nécessaire).
- Corriger les `alt` vides des miniatures vidéo quand elles portent de l’information utile.

### P3
- Traiter `actualites.html` en redirection SEO propre (idéalement HTTP 301, sinon `noindex,follow`).
- Étendre l’audit Lighthouse mobile aux pages non couvertes dans le workflow actuel (`event`, `news`, `shop`).
