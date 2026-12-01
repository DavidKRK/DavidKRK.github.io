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
  - `news.html` ne contient ni canonical, ni `og:url`, ni `twitter:card` dans l’entête ([news.html](../news.html#L2-L16)).
  - `event.html` ne contient pas de canonical ([event.html](../event.html#L2-L15)).
  - `shop.html` ne contient pas de canonical ([shop.html](../shop.html#L2-L15)).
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
  - Canonical homepage en `https://www.davidkrk.com/` ([index.html](../index.html#L11)).
  - `og:url` homepage en `https://davidkrk.com/` ([index.html](../index.html#L15)).
  - Même schéma sur `bio`, `contact`, `event`, `shop` ([bio.html](../bio.html#L12), [bio.html](../bio.html#L16), [contact.html](../contact.html#L12), [contact.html](../contact.html#L14), [event.html](../event.html#L13), [shop.html](../shop.html#L13)).
  - Le site déclare `www` dans `CNAME` et `robots/sitemap` ([CNAME](../CNAME#L1), [robots.txt](../robots.txt#L4), [sitemap.xml](../sitemap.xml#L4)).
- Impact:
  - Signaux d’URL canonique et sociale non alignés, risque de consolidation SEO moins nette.
- Proposition de correction:
  - Standardiser toutes les URL metadata sur `https://www.davidkrk.com`.

### 3) Langue initiale et métadonnées statiques: cohérence dépendante de la stratégie
- Priorité: À évaluer selon la stratégie de langue indexée
- Fichiers concernés:
  - `index.html`, `music.html` (exemples)
- Preuves:
  - Les pages d’exemple ont `lang="en"` et affichent initialement le contenu anglais ([index.html](../index.html#L2), [index.html](../index.html#L63-L84), [music.html](../music.html#L2), [music.html](../music.html#L122-L140)).
  - La description statique de la page d’accueil est en français ([index.html](../index.html#L8)); sur la page musique, le script peut changer la langue du document selon la préférence enregistrée, mais pas les métadonnées statiques ([music.html](../music.html#L306-L329)).
- Impact:
  - Aucune incohérence de langue par défaut n’est établie: l’anglais correspond au rendu initial. Une discordance SEO n’existe que si les métadonnées françaises sont censées décrire cette version anglaise ou si d’autres locales doivent être indexées.
- Proposition de correction:
  - Définir les langues et locales que la stratégie SEO doit indexer; adapter les métadonnées ou créer des URL par locale avec `hreflang` seulement si cela correspond à cette stratégie.

### 4) Miniatures YouTube sans texte alternatif dans la section musique
- Priorité: Moyenne
- Fichiers concernés:
  - `music.html`
- Preuves:
  - Miniatures avec `alt=""` dans le HTML rendu de la grille ([music.html](../music.html#L189)).
  - Contrôle local mobile: 6 images/6 avec `alt` vide sur `music.html`.
- Impact:
  - Opportunité SEO image et accessibilité réduite (même si le titre adjacent apporte du contexte visuel).
- Proposition de correction:
  - Utiliser un `alt` descriptif basé sur le titre vidéo (ou marquer explicitement décoratif si intentionnel et redondance maîtrisée).

### 5) `actualites.html` utilise une redirection méta
- Priorité: Observation vérifiée; conséquence SEO non établie
- Fichiers concernés:
  - `actualites.html`
- Preuves:
  - Redirection via `meta http-equiv="refresh"` ([actualites.html](../actualites.html#L2-L8)).
  - Aucun `meta name="robots"` dans l’entête visible ([actualites.html](../actualites.html#L2-L8)).
- Impact:
  - L’audit confirme la redirection et l’absence de directive robots, mais ne vérifie pas si un moteur indexe cette URL.
- Proposition de correction:
  - Si l’URL ne doit pas être indexée, évaluer `noindex,follow` ou une redirection HTTP 301 côté plateforme.

## Affichage mobile: constats vérifiés

### 6) Pas de débordement horizontal constaté sur les pages testées
- Priorité: Information (point conforme)
- Fichiers concernés:
  - `assets/css/style.css`, `assets/css/news-feed.css`
- Preuves:
  - Contrôle local sur `index`, `news`, `music` en 390px de large: `scrollWidth == clientWidth`.
  - Règles CSS favorables: `overflow-x: hidden` global ([style.css](../assets/css/style.css#L234)), grille news responsive ([news-feed.css](../assets/css/news-feed.css#L7)).
- Impact:
  - Pas d’anomalie bloquante détectée sur ce point précis.
- Proposition:
  - Conserver cette base et compléter par test Lighthouse mobile régulier sur plus de pages.

### 7) Tailles minimales tactiles conformes sur navigation principale
- Priorité: Information (point conforme)
- Fichiers concernés:
  - `assets/css/style.css`
- Preuves:
  - Liens header et boutons langue définis avec `min-height/min-width` à 44px+ ([style.css](../assets/css/style.css#L285), [style.css](../assets/css/style.css#L519), [style.css](../assets/css/style.css#L573)).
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
  - Fond plein écran appliqué globalement ([style.css](../assets/css/style.css#L241)).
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

### H3) Indexation de `actualites.html` non vérifiée
- Priorité: Faible à moyenne, à confirmer
- Indices:
  - La page utilise une redirection méta sans directive robots explicite ([actualites.html](../actualites.html#L2-L8)).
- Pourquoi c’est une hypothèse:
  - L’absence de `noindex` ne prouve pas qu’un moteur indexe cette URL; aucune validation Search Console ou mesure d’indexation n’a été réalisée.
- Vérification recommandée:
  - Vérifier l’état d’indexation et décider si cette URL de transition doit rester accessible aux moteurs.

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
- Définir la stratégie de langues indexées et aligner `lang`/métadonnées en conséquence (`hreflang` si nécessaire).
- Corriger les `alt` vides des miniatures vidéo quand elles portent de l’information utile.

### P3
- Après vérification de la stratégie d’indexation, traiter `actualites.html` si nécessaire (idéalement HTTP 301, sinon `noindex,follow`).
- Étendre l’audit Lighthouse mobile aux pages non couvertes dans le workflow actuel (`event`, `news`, `shop`).

## Décisions de suivi (P2/P3)
- P2: une seule version indexée (rendu initial en anglais, bascule de langue côté client). Pas de `hreflang` ni d'URL par locale tant qu'aucun marché multilingue n'est ciblé.
- P3: `actualites.html` déclare déjà un canonical vers `news.html`. GitHub Pages ne permet pas de 301; on évite `noindex` qui contredirait ce canonical. Aucun changement.
