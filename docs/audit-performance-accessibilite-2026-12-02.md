# Audit performance & accessibilité — 2026-12-02

> Livrable attendu par l'issue #384 (la PR #399, fusionnée sans fichier, ne contenait pas ce document).
> Chaque constat est classé **vérifié** (preuve dans le dépôt) ou **hypothèse** (à confirmer).
> Conformément à la consigne, aucun changement de code applicatif n'est inclus ici.

## Portée

Pages principales : `index.html`, `bio.html`, `music.html`, `event.html`, `news.html`, `contact.html`, `shop.html`, `actualites.html`, `stats.html`.
Ressources : `assets/css/style.css`, `assets/images/`, `assets/music/`, `assets/covers/`, en-têtes de cache, configuration Lighthouse CI (`.lighthouserc.json`, `.lighthouserc-pr.json`).

---

## Constats vérifiés

### [P1] Formulaires de contact sans labels explicites

- **Fichiers** : `contact.html:79-82`, `93-96`, `107-110`, `121-124`, `135-138`, `149-152` (6 formulaires : fr, en, es, eu, ar, uk).
- **Preuve** : champs `<input>` / `<textarea>` avec `placeholder` mais sans `<label for="...">` ni `id`, ni `aria-label`. Exemple : `<input type="text" name="name" placeholder="Votre nom" required />`.
- **Impact** : nom accessible incomplet pour les lecteurs d'écran (WCAG 2.1 — 1.3.1, 3.3.2, 4.1.2), autocomplétion dégradée (pas d'attributs `autocomplete` sur name/email), cible tactile et UX formulaire réduites.
- **Correction proposée** : ajouter `id` + `<label>` associé (visible ou via la classe `.visually-hidden` existante, `style.css:358`), ajouter `autocomplete="name"` / `autocomplete="email"`, conserver le `placeholder` comme aide secondaire.

### [P1] Vignettes YouTube avec `alt` vide et contenu informatif

- **Fichiers** : `music.html:189`.
- **Preuve** : 6 vignettes `<img ... alt="">` ; le titre de la vidéo figure dans le `<p class="yt-title">` voisin, mais l'image seule n'apporte aucun nom accessible, et le lien contient plusieurs éléments sans texte de lien explicite global.
- **Impact** : les lecteurs d'écran annoncent un lien sans nom clair ou redondant selon le contexte (WCAG 2.1 — 1.1.1, 2.4.4).
- **Correction proposée** : soit `alt` descriptif reprenant le titre de la vidéo, soit `aria-label` sur le `<a>` reprenant « Regarder {titre} sur YouTube » si l'image reste décorative.

### [P2] Fichiers audio lourds versionnés et déployés (~87 Mo)

- **Fichiers** : `assets/music/` (ex. `Winx - Don't Laugh - Original Live Raw Mix.ogg` 19,3 Mo, `New Order Blue Monday.ogg` 18,6 Mo, `Patrice Bäumel–Glutes.mp3` 18,0 Mo).
- **Preuve** : `du -sh assets/music` → 87 Mo ; le site est déployé en artefact statique GitHub Pages (`.github/workflows/deploy.yml`), donc ces fichiers alourdissent chaque build et chaque artefact.
- **Impact** : temps de build/déploiement allongés, risque de dépassement des limites Pages, clone du dépôt lourd. Impact visiteur limité (lecture en flux), sauf préchargement éventuel du lecteur.
- **Correction proposée** : héberger l'audio hors du dépôt (CDN, plateforme de streaming déjà utilisée pour Mixcloud/YouTube) ou Git LFS + CDN ; à minima documenter la stratégie.

### [P2] Politique de cache non définie

- **Fichiers** : `netlify.toml` (quasi vide), pas de fichier `_headers`, pas de configuration d'en-têtes dans `deploy.yml`.
- **Preuve** : aucune directive `Cache-Control` trouvée dans la configuration du dépôt.
- **Impact** : dépendance aux en-têtes par défaut de l'hébergeur ; les ressources statiques (CSS, images, icônes) ne bénéficient pas d'une mise en cache longue explicite, ce qui dégrade les visites répétées.
- **Correction proposée** : pour GitHub Pages, les en-têtes ne sont pas configurables — documenter cette limite ; si Netlify sert une partie du trafic, ajouter un `_headers` ciblant `assets/*` (cache immutable) ; envisager un hash de version sur `style.css`.

### [P2] Image LCP lourde et préchargée

- **Fichiers** : `assets/images/david_krk_owl.jpg` (231 Ko), préchargée avec `fetchpriority="high"` dans `index.html:43`.
- **Preuve** : 231 Ko en JPEG non dimensionné côté balise `<img>` correspondante (à confirmer au rendu, voir hypothèses).
- **Impact** : LCP dégradé sur connexions lentes ; le rapport Lighthouse de la PR #399 indiquait **Performance 73/100**.
- **Correction proposée** : conversion WebP/AVIF + `srcset` responsive, dimensions explicites `width`/`height` pour éviter le CLS, conserver le préchargement uniquement si l'image reste l'élément LCP.

### [P3] Classes utilitaires type Tailwind sans framework chargé

- **Fichiers** : `index.html:58` (`sm:text-2xl flex items-center`), `contact.html:74` (`text-center max-w-4xl mx-auto px-4 w-full`), `bio.html`, `music.html`.
- **Preuve** : aucune inclusion de Tailwind (CDN ou build) dans les pages HTML ; `assets/css/style.css` (1033 lignes) ne définit que quelques utilitaires maison (`text-center`, etc.), pas les variantes responsives `sm:`/`md:`.
- **Impact** : styles attendus silencieusement non appliqués (mise en page différente de l'intention), dette de lisibilité du markup.
- **Correction proposée** : retirer les classes orphelines ou porter les utilitaires réellement utilisés dans `style.css`.

### [P3] Nom de fichier avec espaces

- **Fichiers** : `assets/images/logo 30-01-25.png` (espace dans le nom), dupliqué à la racine `logo-30-01-25.png`.
- **Impact** : risque d'URL encodées cassées, confusion entre deux logos (5,6 Ko chacun).
- **Correction proposée** : renommer sans espaces, supprimer le doublon, mettre à jour les références (`index.html:20,28`, `manifest.json`, icônes).

### [P3] Attribut `lang` incohérent avec le contenu par défaut

- **Fichiers** : `index.html:2` (`lang="en"`).
- **Preuve** : la navigation est en anglais, mais le site cible un public francophone et d'autres pages portent un contenu majoritairement français ; à vérifier page par page.
- **Impact** : mauvaise prononciation par les synthèses vocales si la langue déclarée ne correspond pas au contenu (WCAG 2.1 — 3.1.1).
- **Correction proposée** : aligner `lang` avec la langue réelle de chaque page ; sur `contact.html`, les blocs multilingues devraient porter leur propre attribut `lang`.

---

## Hypothèses (à confirmer)

- **Qualité perçue des alternatives YouTube selon le contexte AT** : le comportement exact dépend du couple navigateur/lecteur d'écran ; un test manuel NVDA/VoiceOver est nécessaire avant de trancher entre `alt` descriptif et `aria-label` sur le lien.
- **Erreurs console en production** : signalées comme récurrentes dans les rapports Lighthouse CI (`errors-in-console` en `warn`), mais aucune capture locale reproductible n'a été réalisée dans cet environnement (accès réseau restreint).
- **Part du CSS réellement inutilisée** : `style.css` fait ~20 Ko ; l'audit `unused-css-rules` est en `warn` dans `.lighthouserc.json`, sans mesure chiffrée disponible ici.
- **Dimensions manquantes sur l'image LCP** : à vérifier au rendu (la balise `<img>` héro d'`index.html` n'a pas été inspectée en contexte navigateur).

---

## Vérifications non réalisées

- Tests manuels avec technologies d'assistance (NVDA, JAWS, VoiceOver).
- Exécution locale de Lighthouse (environnement sans accès sortant vers Chrome/services Google).
- Mesure réelle du taux de CSS/JS inutilisé (coverage DevTools).
- Vérification des en-têtes de cache en production (`curl -I` sur www.davidkrk.com).
- Contraste des couleurs au ratio WCAG sur l'ensemble des pages (signalé en `warn` seulement).

## Risques résiduels

- Les scores Lighthouse CI actuels (Performance 73 sur le preview Netlify de la PR #399) peuvent varier selon l'environnement d'exécution.
- Le retrait des classes utilitaires orphelines doit être validé visuellement page par page.

---

## Plan d'action priorisé

| Priorité | Action | Effort | Issue/PR cible |
|---|---|---|---|
| P1 | Ajouter labels + `autocomplete` aux 6 formulaires de `contact.html` | Faible | #384 |
| P1 | Corriger l'accessibilité des vignettes YouTube (`music.html`) | Faible | #384 |
| P2 | Optimiser l'image LCP (WebP, `srcset`, dimensions) | Moyen | #384 |
| P2 | Déplacer l'audio hors du dépôt (87 Mo) | Moyen/élevé | Nouvelle issue |
| P2 | Documenter/définir la stratégie de cache | Faible | #384 |
| P3 | Nettoyer les classes utilitaires orphelines | Faible | #384 |
| P3 | Renommer `assets/images/logo 30-01-25.png`, supprimer le doublon | Faible | #384 |
| P3 | Aligner les attributs `lang` page par page | Faible | #384 |

> Chaque action fera l'objet d'une PR dédiée, validée visuellement et via Lighthouse CI avant fusion.
