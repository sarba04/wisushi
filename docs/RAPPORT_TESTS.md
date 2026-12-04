# Rapport de tests — WITISUSHI

Date : 2026-12-03 · Build : `npm run build` sans erreur · `astro check` : 0 erreur, 0 avertissement.

Mesures refaites avec le **kit de marque officiel** et la vraie photo `sushi-01`.

## Refonte premium (panier, cartes, accueil mobile, Bon à savoir)

- **Tests automatiques** (`node tests/e2e.mjs`) : tous réussis. Nouveaux cas : accès « Ma commande » dans l'en-tête, compteur, tiroir limité aux créations choisies, total 335 DH, sous-total de ligne, message WhatsApp inchangé, « Retirer », tiroir vide (envoi impossible), bouton flottant « Ma commande · total », retour au lien WhatsApp général, accueil sans intro.
- **Largeurs 375, 390, 430, 768 et 1440 px** : aucun défilement horizontal, aucune erreur console, aucune cible tactile < 24 px. Pages `/avis`, `/admin`, `/mentions-legales`, `/404` : aucune erreur console.

## Lighthouse mobile (Moto G simulé, 4G lente)

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` (staging, refonte premium) | 97 | 100 | 100 | 69* | 2,5 s** | 0,001 | 10 ms |
| `/avis` (staging) | 100 | 100 | 100 | 69* | 1,5 s | 0 | 0 ms |
| `/` (production) | — | — | — | **100** | — | — | — |

\* En staging, le `noindex` est volontaire (§10) : c'est la seule pénalité SEO. Avec `PUBLIC_STAGING=false`, le score SEO est de 100.

\*\* **Le LCP de l'accueil dépasse l'objectif de 2 s en simulation.** L'élément LCP est désormais la photo du Hero (52 Ko). Lighthouse simule une 4G lente et un CPU quatre fois plus lent. Dans cette simulation, il ajoute le téléchargement de la photo au premier rendu (1,5 s), ce qui donne 2,3 à 2,4 s selon les passages. Le LCP réellement mesuré dans la trace, sans bridage, est de 82 ms, et l'image est chargée en priorité haute dès le début. Deux pistes ont été testées. Le CSS est désormais intégré au HTML : 10 Ko, donc plus aucune requête bloquante, pour un gain d'environ 0,1 s. Le préchargement de l'image, lui, n'a rien apporté et a été retiré. Le levier restant serait de servir une photo plus légère sur mobile, au prix de la netteté. ⏳ À mesurer sur un vrai téléphone en 4G sur le staging avant de trancher.

## Budgets

| Poste | Budget | Mesuré |
|---|---|---|
| JS initial (gzip) | ≤ 90 Ko | **≈ 2,6 Ko** (+ formulaire 2 Ko et avis 1,7 Ko, chargés à la demande) |
| Moteur de motion GSAP + Lenis (gzip) | chargé après le rendu | ≈ 56 Ko, jamais chargé en mouvement réduit |
| CSS (gzip) | ≤ 30 Ko | **≈ 10 Ko**, intégré au HTML |
| Image du Hero | ≤ 160 Ko | **52 Ko** (WebP 800 px), 25 Ko en 480 px |

## Tests automatisés (`npm test`, Chromium) : 36 tests, tous réussis

- **WhatsApp** : 11 liens vérifiés. Ils pointent vers `wa.me/212619484381` avec le bon message : les 4 produits (« …commander 6 pièces de <produit>. ») et le message général pour hero, steps, floating, footer, header et menu.
- **Formulaire d'avis** :
  - un formulaire vide affiche 4 erreurs et le résumé reçoit le focus ;
  - le compteur de caractères est juste ;
  - la charge utile envoyée est correcte et le message de succès s'affiche ;
  - une photo JPEG 2400 px **avec EXIF et GPS** est envoyée en WebP 1200 px, sans aucune métadonnée.
- **Sans JavaScript** : aucun contenu masqué, pas d'intro.
- **Mouvement réduit** : ni intro, ni Lenis, ni GSAP.
- **Intro** : jouée une seule fois par session.
- **Production** : aucun avis fictif (les exemples `?demo=1` ont été supprimés), mode relecture `?draft=1` limité au développement local, aucune erreur de formulaire affichée avant envoi.
- **Menu mobile** : le focus est piégé, Échap ferme le menu et le focus revient sur le bouton.
- **Débordement horizontal** : aucun à 375, 393, 412 et 768 px.

## Bon de commande (ajouté le 3 déc. 2026)

- Carte : « Ajouter » se transforme en sélecteur « − n + » dans la ligne, avec un récapitulatif « Voir ma commande · n créations · total ». Avec le ticket, 2 × Crunchy Truite Avocat + 1 × Makis Truite Frite Avocat donnent un total de **335 DH** et le message attendu. Revenir à 0 réaffiche « Ajouter » et masque le récapitulatif.
- Le bouton flottant mobile envoie le même message.
- Un badge de quantité s'affiche sur la carte.
- Quand le bon est vidé, le message général revient.
- Sans JavaScript, le ticket reste masqué et le bouton WhatsApp général s'affiche.
- Lighthouse de l'accueil : voir la mesure à jour ci-dessous.

## Fonction `submit-review` (services Supabase et Turnstile simulés) : 14 cas, tous réussis

- Envoi valide accepté (201). Le statut est **forcé à `pending`** et l'IP est stockée **hachée** (SHA-256 salé), jamais en clair.
- Honeypot rempli : réponse 201 simulée, **rien n'est inséré**.
- Refus 422 : note hors 1–5, nom complet au lieu de « Prénom I. », commentaire de moins de 20 caractères, consentement absent, produit inconnu, photo non WebP.
- Captcha invalide : 403. Quatrième envoi de la même IP en 24 h : 429. Méthode GET : 405.
- Une photo WebP valide est téléversée.

Les règles RLS (`supabase/schema.sql`) seront à vérifier sur le vrai projet Supabase dès que l'accès sera donné : un INSERT anonyme avec `status='approved'` doit être refusé, et un SELECT anonyme ne doit renvoyer que les avis `approved`.

## Responsive (captures dans `docs/screenshots/`)

| Largeur | Résultat |
|---|---|
| 375 px (iPhone SE) | ✅ captures `s-375-*` : Hero, carrousel natif scroll-snap, bouton WhatsApp flottant, formulaire /avis |
| 393 px (iPhone 15) · 412 px (Android) | ✅ pas de débordement (tests automatisés) |
| 768 px (iPad) | ✅ pas de débordement |
| 1440 px | ✅ captures `s-1440-*` : Signatures épinglée en défilement horizontal, Savoir-faire, étapes, bloc orange, avis, footer |
| 1024 / 1920 px | ⏳ à vérifier visuellement |

## Navigateurs

| Navigateur | Statut |
|---|---|
| Chromium (Playwright) | ✅ testé |
| Safari iOS, Chrome Android (appareils réels), Firefox | ⏳ à faire sur le staging Netlify (HEIC à tester sur iPhone) |

## Accessibilité (manuel + Lighthouse 100)

- Un seul H1 par page, hiérarchie H2/H3, lien d'évitement, focus visible (anneau orange de 2 px, décalé de 3 px).
- Contrastes : brun/ivoire 12,7:1 · brun/orange 4,9:1 (texte des boutons) · `--orange-text`/ivoire 4,7:1 (liens) · sable/brun 7,8:1. Les contours des champs et des étoiles sont en brun-700 (≥ 3:1). L'orange sur ivoire reste décoratif.
- Cibles tactiles ≥ 44 px. Étoiles de notation en boutons radio natifs (flèches du clavier, libellé « 4 étoiles sur 5 »).
- Tiroir d'avis en `<dialog>` natif : focus piégé, Échap, retour du focus.

## Motion « pages empilées » (vérifié à 390 et 1440 px)

- Hero → Concept et Carte → Savoir-faire : la section du dessous reste posée, recule (échelle 0,9) et s'assombrit pendant que la suivante la recouvre avec des coins arrondis. Captures `empilement-*.png`.
- Manifeste : les mots s'encrent au fil du scroll (opacité seule). Capture `manifeste-encre-1440.png`.
- Ancres du menu testées depuis des sections collées : arrivée juste sous le header (16 px), Accueil → haut de page.
- Mouvement réduit et sans JS : aucun empilement, aucune parallaxe (tests e2e).

## Concept (vérifié à 390 et 1440 px)

- Chiffre « 01 » géant en filigrane (parallaxe), manifeste en très grand corps qui s'encre au scroll, geste de pinceau dessiné dans la marge.
- Les 4 piliers en cartes empilées (sticky, CSS pur, lisible sans JS) ; la carte posée recule et s'assombrit à l'arrivée de la suivante. Captures `concept-*.png`.
- Monogramme en filigrane : fichiers officiels uniquement (03_monogramme_WT.svg, app_WITISUSHI.svg sur la carte brune), jamais recoloré.

## Reconception de « La carte »

- Ordinateur (≥ 1024 px) : index sticky à gauche (numéro, nom, prix, quantité choisie, création en cours surlignée par le filet orange) et accès « Voir ma commande » ; à droite, une grande page par création (photo 3:2, nom, pièces, prix, ajout).
- Mobile / tablette : créations en colonne, photo 4:3, prix et bouton d'ajout de 56 px ; récapitulatif sous la carte et bouton flottant.
- Tiroir « Ma commande » : total indicatif et bouton d'envoi épinglés en bas, toujours visibles.
- « Gamme complète à venir » retiré de l'affichage public.
- Vérifié à 375 / 390 / 430 / 768 / 1440 px : aucun débordement horizontal, aucune erreur console ; `tests/e2e.mjs` : tous les tests passent. Captures : `docs/screenshots/carte/`.

## Audit final et perfectionnement (deuxième passe)

**Corrections**
- Commander (mobile) : le bloc orange débordait à droite (texte et bouton tronqués) ; grille corrigée.
- Hero : à 320 px, le contenu dépassait de l'écran ; corrigé. Doublons supprimés (« À partir de 95 DH » et le fait répétant l'accroche). Sur ordinateur, l'image est décalée et le dégradé renforcé pour que le titre se lise sans passer sur les pièces ; sur mobile, la photo est plus grande.
- Production : avis d'exemple (`?demo=1`) supprimés ; mode relecture (`?draft=1`) limité au développement local ; mention « staging » retirée du formulaire.

**Refontes**
- Concept : quatre chapitres alternés, chacun avec sa couleur et son motif tracé (origine, coupe d'une pièce, composition, méridiens), dessinés à l'apparition ; aucune photo répétée.
- Savoir-faire : un seul gros plan (plus de photo répétée du Hero), « Les gestes » (matière, geste, dressage) et « La signature de notre chef » présentée comme une fiche. Aucun nom ni visage.

**Tests**
- `tests/e2e.mjs` : 51 vérifications OK, dont le parcours multi-produits (2 × Crunchy Truite Avocat + 1 × Makis Truite Frite Avocat = 335 DH, message WhatsApp exact), quantités, retrait, tiroir vide, bouton flottant, formulaire d'avis (aucune erreur avant envoi, résumé d'erreurs, compteur, succès), absence de contenu provisoire, menu mobile (focus piégé, Échap), mouvement réduit, lecture sans JS.
- Débordement et textes coupés : 320 / 375 / 390 / 430 / 768 / 1024 / 1440 px sur `/`, `/avis`, `/mentions-legales`, `/404` : aucun, aucune erreur console.
- Lighthouse mobile : performance 97, accessibilité 100, bonnes pratiques 100, SEO 69 (uniquement le `noindex` volontaire du staging). LCP 2,5 s, CLS 0,001, TBT 60 ms.

## Refonte visuelle premium

- Hero éditorial clair (titre asymétrique, page photo verticale, légende verticale, sommaire des faits), en-tête sur une ligne dès 1024 px.
- Carte : emplacements sans photo en « page de titre » claire (passe-partout, monogramme, chiffre romain).
- Interlude photographique pleine largeur (sésame) entre le Concept et le Savoir-faire.
- Footer « dernière page » : phrase de fin, sommaire numéroté, contact, marque, colophon.
- Tests de bout en bout : tous OK. Débordements / textes coupés (320 → 1440 px, accueil, /avis, mentions, 404) : aucun. Console : aucune erreur.
- Ancres du menu : chaque section arrive à 100 px du haut (sous l'en-tête). Lien actif correct.
- Lighthouse mobile : performance 97, accessibilité 100, bonnes pratiques 100 ; LCP 2,5 s, CLS 0,001, TBT 20 ms.
- Captures : `docs/screenshots/refonte/`.


## Phase 01 — Hero (direction créative)

- Composition « la terre et le geste » : la photo produit déborde vers la droite. Elle est entourée d'un détail matière annoté « 01 La matière », d'une encoche ivoire qui porte le titre et d'une ligne de pied annotée « 02 Le geste ».
- Rendu vérifié à 390×844, 430×932, 768×1024, 1024×768, 1440×900 et 1920×1080 (captures dans `docs/screenshots/hero-phase01/`). À partir de 1024 px, le Hero tient dans l'écran avec les deux CTA visibles. Aucun débordement horizontal.
- e2e : tous les tests passent. Ancres : OK. Aucun texte rogné.
- Lighthouse mobile : performance 95, accessibilité 100, bonnes pratiques 100, SEO 69 (seulement le `noindex` du staging). LCP 2,6 s, CLS 0,001, TBT 150 ms. Le LCP reste limité par la photo du Hero : il faudra une vraie photo optimisée.

## Inspirations client (B.Burger, Dishly, Bamzi), adaptées à la charte
- **Repères d'imprimeur** (classe `.proof`) : traits de coupe aux angles et cadre fin décalé derrière les photos. Appliqués au Hero, aux pages de la carte et au Savoir-faire. Ils apparaissent après la photo.
- **Menu en liste à points** : il est maintenant visible aussi sur mobile. Chaque ligne porte un bouton « + » (44 px) qui ajoute la création à la commande. Testé : 2 ajouts donnent « × 2 » dans le menu et 2 sur le badge du panier.
- **Bandeau des ingrédients** : Manioc · Avocat · Truite · Thon, icônes maison qui se dessinent à l'apparition. Il ne défile pas.
- **Logotype géant** : le SVG officiel `09_logotype_seul.svg` occupe toute la largeur sur une bande ivoire, en fin de footer. Le cadre rogne seulement les marges vides du fichier.
- e2e : OK (le débordement à 768 px a été corrigé). Aucun texte rogné, ancres OK. Lighthouse mobile : performance 96, accessibilité 100, bonnes pratiques 100, CLS 0,001, TBT 80 ms.
