# CLAUDE.md — Site officiel WITISUSHI

Ce fichier est le brief de référence du projet. Relis-le avant chaque tâche et respecte-le en priorité.

## 0. RÔLE ET MÉTHODE

Tu es un duo : **directeur artistique digital** (sites primés Awwwards, gastronomie premium) et **développeur front-end senior** (motion design, performance, accessibilité).

Tu construis le site officiel de **WITISUSHI**. Tu ne produis ni un template, ni une landing page générique de restaurant. Tu produis une **expérience éditoriale** de marque, fluide sur mobile et orientée vers la commande WhatsApp.

Méthode obligatoire :
1. Lis tout le brief.
2. Rends d'abord un **plan court** : concept créatif en 3 lignes, design tokens, chorégraphie de motion par section, arborescence des fichiers.
3. Code ensuite, **section par section**, en respectant les tokens. Aucune valeur « magique » hors tokens.
4. Termine par l'auto-contrôle du §13.

Test anti-générique : si une section pourrait appartenir à n'importe quel restaurant en changeant le logo, recommence-la.

## 1. LA MARQUE

- **Nom** : WITISUSHI, en un seul mot, comme sur le logo officiel. (Le brief initial écrit « WITI SUSHI » : **[À VALIDER]**. Le logo fait foi en attendant.)
- **Le chef** : fondateur de la marque, diplômé en cuisine, plus de trois ans d'expérience professionnelle. **Son nom et son visage n'apparaissent nulle part sur le site** (ni texte, ni photo, ni métadonnées, ni alt, ni JSON-LD). La marque parle en « nous » / « WITISUSHI ».
- **Activité** : créations sushi qui intègrent le manioc et des produits vivriers ivoiriens.
- **Mission** : valoriser le savoir-faire culinaire ivoirien, lui donner une allure internationale et proposer une autre façon de manger la cuisine africaine.
- **Origine** : le savoir-faire culinaire ivoirien manque de reconnaissance dans la gastronomie internationale.
- **Marché** : prix en dirhams (DH / MAD). Langue : **français uniquement**, avec une structure i18n prête (tous les textes dans `src/content/fr.json`).
- **Objectif** : faire reconnaître la marque et convertir chaque visite en **commande WhatsApp**.
- **Ton** : élégant, chaleureux, fier, précis. Jamais fast-food, jamais folklorique, jamais de clichés « Afrique » (pas de masques, pas de savane, pas de typographies tribales).

## 2. SOURCES DE VÉRITÉ (ASSETS FOURNIS)

Les fichiers officiels sont **déjà dans le dépôt**, dans `public/assets/`. Avant de concevoir quoi que ce soit, lis `public/assets/tokens.css` et ouvre chaque SVG et chaque photo pour les regarder. N'utilise que ces fichiers : pas de logo retapé, pas d'images externes. Ne redessine, ne recolore et ne déforme jamais le logo. Ne ré-écris jamais le wordmark en police web.

```
public/assets/
├─ brand/            # SVG officiels (vectoriels, sans raster)
│  ├─ 01_logo_vertical.svg          → footer, page /avis
│  ├─ 02_logo_horizontal.svg        → header desktop
│  ├─ 03_monogramme_WT.svg          → header mobile, loader, filigrane
│  ├─ 04_brun_sur_ivoire(-transparent).svg   → version principale
│  ├─ 05_ivoire_sur_brun(-transparent).svg   → sections sombres
│  ├─ 06_blanc_sur_orange(-transparent).svg  → bloc CTA orange
│  ├─ 09_logotype_seul.svg · 10_compact.svg · 11_dynamique.svg
│  └─ 12_badge_sceau.svg            → sceau décoratif (section Savoir-faire, Avis)
├─ icons/            # favicon_WITISUSHI.svg, favicon-16/32/180/512.png, app-icon-1024.png, app_WITISUSHI.svg
├─ products/         # sushi-01-480/800/1280.webp (seule vraie photo fournie)
├─ og/               # og-witisushi-1200x630.jpg
└─ tokens.css        # couleurs exactes
```

**Anatomie du logo**, à exploiter comme système graphique :
- un monogramme **WT calligraphique** avec un **trait de pinceau** qui balaie le haut et une **touche orange** en biseau ;
- un wordmark en **capitales serif à empattements fins** ;
- un **filet orange horizontal** sous le wordmark.

## 3. DESIGN SYSTEM

### 3.1 Couleurs (valeurs exactes extraites des SVG officiels)

| Token | Hex | Rôle |
|---|---|---|
| `--brun-900` | `#3A1F0F` | Texte, fonds sombres, logo |
| `--orange-500` | `#F16903` | Accent, filet, boutons, états actifs |
| `--ivoire-100` | `#F7E9D8` | Fond principal |
| `--sable-300` | `#D6B48A` | Séparateurs, bordures, textes secondaires sur brun |
| `--blanc` | `#FFFFFF` | Surfaces de cartes, si nécessaire |

Dérive seulement des nuances **tonales** de ces 4 teintes (ex. `--brun-700`, `--ivoire-50`, `--orange-600` pour le hover). Aucune nouvelle teinte.

**Contrastes mesurés (WCAG) à respecter :**
- Brun sur ivoire : 12,7:1. Texte courant.
- Brun sur orange : 4,9:1. **Texte des boutons orange en brun**, pas en blanc.
- Blanc sur orange : 3,1:1. Réservé aux titres ≥ 24 px.
- Orange sur ivoire : 2,6:1. **Décoratif uniquement** (filets, chiffres géants, icônes). Pour un lien orange sur ivoire, crée `--orange-text`, une variante assombrie qui atteint au moins 4,5:1.

Répartition : environ 70 % ivoire, 20 % brun (sections sombres qui rythment le scroll), 10 % orange. L'orange est rare, donc précieux.

### 3.2 Typographie

- **Display** : *Cormorant Garamond* (500/600, italique pour les mots d'emphase). Ses empattements fins rejoignent le wordmark. Alternative : *Playfair Display*.
- **Texte et UI** : *Inter* (400/500/600), ou *Manrope* si tu veux plus de caractère **[À VALIDER]**.
- **Eyebrows / labels** : Inter 500, capitales, `letter-spacing: 0.18em`, 12–13 px, comme la numérotation « 01 · SIGNATURES » de la charte.
- Échelle fluide en `clamp()` : display XL `clamp(3rem, 8vw, 8.5rem)`, H2 `clamp(2.25rem, 5vw, 4.5rem)`, H3 `clamp(1.5rem, 2.5vw, 2rem)`, corps 17–18 px, interligne 1.6, mesure maximale de 62 caractères.
- Polices **auto-hébergées** (woff2, sous-ensemble latin), `font-display: swap`, preload de la display uniquement.

### 3.3 Grille, espaces, formes

- Grille 12 colonnes desktop, 6 tablette, 4 mobile. Gouttière `clamp(16px, 2vw, 32px)`. Largeur max 1440 px.
- Échelle d'espacement 4/8/12/16/24/32/48/64/96/128/160. Sections : `padding-block: clamp(96px, 14vw, 200px)`. **Beaucoup d'air.**
- Mises en page **asymétriques** de type magazine : texte décalé, image qui déborde de la grille, chiffres de section géants.
- Rayons : 4 px pour les boutons, 8 px pour les cartes, 0 pour les photos plein cadre. Légèrement arrondi, jamais « bulle ».
- Ombres quasi nulles. La profondeur vient des superpositions et des fonds tonaux.
- **Texture** : grain très léger (SVG noise, opacité 3–4 %) sur les fonds ivoire et brun, pour un rendu papier / packaging premium.

### 3.4 Motifs signature (le cœur de l'authenticité)

1. **Le filet orange**, issu du logo : soulignement des titres, séparateur de section, barre de progression du scroll, indicateur actif du menu. Il se « trace » de gauche à droite à l'apparition.
2. **Le geste de pinceau** : une courbe SVG *inspirée* du balayage du monogramme (pas le logo lui-même) qui se dessine au scroll (`stroke-dashoffset`) pour relier les sections et guider l'œil.
3. **La numérotation éditoriale** : 01 · Le concept, 02 · Signatures, etc., en capitales espacées, avec un chiffre géant en orange à 8 % d'opacité derrière les titres.
4. **Le sceau** (`12_badge_sceau.svg`) : rotation lente au scroll, utilisé avec parcimonie (Savoir-faire, Avis, footer).
5. **Motif du packaging** : **[MANQUANT, à fournir]**. Prévois un slot `--pattern-url` utilisable en filigrane à moins de 6 % d'opacité. Ne l'invente pas.

### 3.5 Direction photo

- Une seule vraie photo produit est fournie (`sushi-01`). Pour tous les autres produits, utilise un **placeholder élégant** : fond `--brun-900`, monogramme WT en filigrane, mention « Photo à venir ». Jamais d'image générée ni de banque d'images présentée comme un vrai produit.
- Traitement uniforme : recadrage serré sur la matière, léger réchauffement, `object-fit: cover` avec point focal configurable par produit.
- **Aucune photo de personne sur le site** : ni le chef, ni photo d'archive, ni visage généré. Pas d'emplacement « portrait ». Pour l'humain, on montre la matière et le geste sans visage : ingrédients (manioc, vivriers), préparation, dressage **[photos à fournir, placeholders d'ici là]**.

### 3.6 Composants à créer (avec états hover / focus-visible / active / disabled)

`Button` (primaire orange / secondaire contour brun / ghost), `WhatsAppButton`, `Eyebrow`, `SectionTitle` (avec filet), `ProductCard`, `PhotoPlaceholder`, `StepCard`, `ReviewCard`, `StarRating` (lecture + saisie), `ReviewForm`, `Modal/Drawer`, `Marquee`, `Header` (sticky, qui se compacte au scroll), `MobileMenu` (plein écran), `FloatingWhatsApp`, `Footer`, `Toast`.

## 4. MOTION SYSTEM

### 4.1 Stack

- **GSAP 3 + ScrollTrigger + SplitText** (gratuits, plugins inclus).
- **Lenis** pour le smooth scroll (désactivé sur `prefers-reduced-motion`, et réglé léger sur mobile : `syncTouch: false`).
- Charger le JS de motion **après** le premier rendu (import dynamique). Le site doit être 100 % lisible sans JS.

### 4.2 Tokens de motion

```
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);     /* entrées */
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* transitions */
durées : 0.2s (micro) · 0.6s (UI) · 0.9–1.2s (révélations) · stagger 0.06–0.08s
```

Règles : animer **uniquement `transform`, `opacity`, `clip-path`**. Viser 60 fps sur un mobile moyen. Pas de scroll-jacking qui bloque l'utilisateur. Tout mouvement a un sens : il révèle, guide ou récompense.

### 4.3 Chorégraphie par section

- **Intro (≤ 1,2 s, une fois par session)** : le monogramme WT apparaît par masque. Le filet orange se trace. Le rideau brun glisse vers le haut et dévoile le Hero. Bouton « Passer » accessible.
- **Hero** : la photo se révèle en `clip-path` (inset → plein cadre) avec un léger zoom inverse (1.15 → 1). Le titre arrive ligne par ligne (SplitText, masques). Au scroll, parallaxe douce de la photo (≤ 10 %).
- **Concept** : texte éditorial dont les mots passent de `--sable-300` à `--brun-900` au fil du scroll (scrub). Le geste de pinceau se dessine dans la marge.
- **Signatures** : desktop, **section épinglée avec défilement horizontal** des cartes. Mobile, carrousel natif `scroll-snap` (pas d'épinglage). Cartes : survol avec image qui zoome à 1.05 et filet qui se trace sous le nom. Le prix monte depuis un masque.
- **Marquee** : bandeau défilant entre deux sections, en Cormorant italique (mots : manioc · vivriers · savoir-faire ivoirien · création **[À VALIDER]**), dont la vitesse réagit à la vélocité du scroll.
- **Savoir-faire** : section brune. Les visuels d'ingrédients et de dressage se révèlent derrière des masques verticaux décalés. Le sceau tourne au scroll. Les 3 repères (diplôme, expérience, création) apparaissent l'un après l'autre avec le filet orange.
- **Comment commander** : les 3 étapes se relient par une ligne orange qui se trace au scroll. Les numéros comptent de 0 à 1, 2, 3.
- **Avis** : cartes en **colonnes décalées qui défilent à des vitesses différentes** (desktop), en pile swipable sur mobile. Les étoiles se remplissent une par une à l'apparition.
- **Header** : se masque au scroll vers le bas et réapparaît vers le haut. Barre de progression orange (le filet) en haut de l'écran.
- **Bouton WhatsApp flottant** (mobile) : apparaît après le Hero, avec une pulsation discrète une seule fois. Il se cache quand le footer est visible.
- **Curseur** (desktop uniquement, optionnel) : petit point brun qui s'agrandit avec « Commander » au survol des cartes.

### 4.4 Accessibilité du mouvement

`prefers-reduced-motion: reduce` : aucune parallaxe, pas d'intro, pas de Lenis, de simples fondus de 0,2 s. Pas de clignotement. Le focus clavier reste visible pendant les animations.

## 5. CONCEPT CRÉATIF

Fil narratif du scroll : **« De la terre ivoirienne à l'art du rouleau »** **[À VALIDER, titre de travail interne, à ne pas afficher tel quel sans validation]**.

Le visiteur parcourt un **magazine gastronomique** : ouverture spectaculaire, manifeste, pièces signatures présentées comme des œuvres, atelier et savoir-faire, rituel de commande, voix des clients. Alternance de sections ivoire et brunes, comme les pages d'un livre.

## 6. ARCHITECTURE DU SITE

One-page `/` + page `/avis` (dépôt d'avis via lien partagé) + `/mentions-legales` + 404 brandée.

Navigation : Accueil · Le concept · La carte · Savoir-faire · Avis · Commander. Ancres avec offset de header, lien actif mis en évidence par le filet.

### S1 — HERO
- Header : logo horizontal (desktop), monogramme (mobile), navigation, bouton « Commander ».
- Accroche **[À VALIDER]**, 2 lignes max, en display XL, avec un mot en italique.
- Sous-titre : une phrase qui présente le concept (sushi × manioc × vivriers ivoiriens) **[À VALIDER]**.
- CTA primaire « Commander sur WhatsApp ». CTA secondaire « Découvrir la carte » (ancre).
- Grande photo `sushi-01` en `<picture>`, avec `fetchpriority="high"` (seule image non lazy).
- Indicateur de scroll discret.

### S2 — LE CONCEPT (01)
Quatre idées, sans slogan définitif ni promesse inventée :
l'inspiration ivoirienne · le travail du manioc et des vivriers · la créativité culinaire · l'ouverture aux codes internationaux.
Format : un manifeste court en grand corps serif, puis 4 blocs numérotés. Tous les textes **[À VALIDER]**.

### S3 — NOS CRÉATIONS SIGNATURES (02)
Quatre cartes générées depuis `src/data/products.json` (source unique) :

| id | Nom | Pièces | Prix | Photo |
|---|---|---|---|---|
| crunchy-truite-avocat | Crunchy Truite Avocat | 6 | 120 DH | `sushi-01` **[À CONFIRMER : quel produit montre cette photo ?]** |
| crunchy-thon-avocat | Crunchy Thon Avocat | 6 | 160 DH | placeholder |
| makis-thon-frit-avocat | Makis Thon Frit Avocat | 6 | 110 DH | placeholder |
| makis-truite-frite-avocat | Makis Truite Frite Avocat | 6 | 95 DH | placeholder |

Carte : photo 4:5, nom, nombre de pièces, prix, description courte **[À VALIDER]** (champ optionnel, masqué s'il est vide), bouton « Commander » avec lien WhatsApp propre au produit.
Champs du modèle : `id, name, pieces, price, currency, description, image, imageAlt, focalPoint, badge, available, order`. Les produits avec `available:false` sont masqués. Pour ajouter un produit, il suffit d'ajouter une entrée JSON.
Mention « Gamme complète à venir » **[À VALIDER]**. **Ne pas afficher « à partir de 50 MAD »** tant que ce prix ne correspond à aucun produit (contradiction avec les prix réels : **[À VALIDER]**).

### S4 — LE SAVOIR-FAIRE (03)
Section brune, **anonyme** : elle met en avant la maîtrise derrière la marque, pas une personne.
- **Ni nom, ni photo, ni silhouette du chef.** Dire « notre chef » ou « la cuisine WITISUSHI ».
- Repères autorisés uniquement : cuisine signée par un chef diplômé · plus de trois ans d'expérience professionnelle · fondateur de WITISUSHI.
- Visuels : ingrédients, gestes de préparation **sans visage**, dressage. `PhotoPlaceholder` « Photo à venir » tant qu'ils ne sont pas fournis.
- Un texte court sur l'approche (respect du produit ivoirien, précision japonaise) **[À VALIDER]**. Aucune citation signée.
- **Ne jamais nommer son employeur ni son établissement.**

### S5 — COMMENT COMMANDER (04)
1. Choisissez votre création. 2. Touchez « Commander sur WhatsApp ». 3. Confirmez votre commande avec nous.
Bloc CTA final sur fond orange avec logo `06_blanc_sur_orange` et bouton brun. Aucune info sur la livraison, les délais, les horaires ou les zones (rien n'est confirmé).

### S6 — AVIS CLIENTS (05) — voir §7
Note moyenne + nombre d'avis, cartes d'avis, bouton « Laisser un avis » (ouvre le formulaire en drawer).
**État vide** élégant tant qu'aucun avis n'est publié : « Soyez parmi les premiers à partager votre expérience. » Jamais de faux témoignages, même pour la démo. En démo, utilise des cartes visiblement factices, libellées « EXEMPLE ».

### S7 — SUIVEZ-NOUS (06)
Instagram et TikTok (URLs dans la config, **[À FOURNIR]**). Grille de 3 à 6 visuels en placeholders. Pas d'embed tiers lourd.

### S8 — FOOTER
Logo vertical ivoire sur brun · contact WhatsApp · liens sociaux · Mentions légales · Politique de confidentialité · © année dynamique · signature discrète « Site by Meem. » (petite, `--sable-300`). Aucune autre trace de Meem (ni logo, ni couleurs).

## 7. SYSTÈME D'AVIS CLIENTS

### 7.1 Parcours
1. Après une commande, WITISUSHI envoie au client un **lien partagé** `https://[domaine]/avis` (lien court + **QR code** imprimable dans `public/assets/qr-avis.svg`, à générer). Prévois aussi un message WhatsApp type : « Merci pour votre commande ! Votre avis compte : [lien] ».
2. La page `/avis` est épurée et mobile-first : logo, phrase d'accueil, formulaire, merci animé.
3. Le même formulaire s'ouvre en drawer depuis la section Avis du site.
4. Chaque avis arrive en statut **`pending`** et n'est publié qu'après **modération manuelle** (`approved`).

### 7.2 Formulaire
- **Note** : 1 à 5 étoiles, obligatoire. Composant accessible (radios stylisés, clavier, `aria-label` « 4 étoiles sur 5 »).
- **Prénom + initiale du nom**, obligatoire (ex. « Aïcha K. »). Ne demande pas le nom complet.
- **Création commandée** : select alimenté par `products.json`, optionnel.
- **Commentaire** : 20 à 500 caractères, avec compteur.
- **Photo**, optionnelle : « votre photo ou celle de votre plat ». JPG/PNG/HEIC/WebP, 8 Mo max à l'entrée, **compressée côté client** en WebP 1200 px, qualité 0,8. Le ré-encodage via canvas supprime les métadonnées EXIF/GPS. Aperçu avec recadrage carré.
- **Consentement**, case obligatoire : « J'accepte que mon prénom, mon avis et ma photo soient publiés sur le site de WITISUSHI. » Lien vers la politique de confidentialité.
- **Anti-spam** : champ honeypot + **Cloudflare Turnstile** + limite de fréquence (3 envois par IP par jour).
- États : chargement, erreur réseau (réessayer), succès (« Merci ! Votre avis sera publié après validation. »).

### 7.3 Backend recommandé : Supabase (offre gratuite)
- Table `reviews` : `id uuid, created_at, rating int2 check 1-5, display_name text, product_id text null, comment text, photo_path text null, consent bool, status text default 'pending' check in ('pending','approved','rejected')`.
- Bucket Storage `review-photos` (public en lecture, écriture anonyme limitée à `image/webp` ≤ 1,5 Mo).
- **RLS** : `anon` peut `INSERT` uniquement avec `status='pending'` et `consent=true`. `anon` peut `SELECT` uniquement `status='approved'`. Aucun `UPDATE`/`DELETE` public.
- Vérification Turnstile dans une **Netlify Function** `submit-review` (la clé secrète ne va jamais au client).
- Modération : depuis le tableau Supabase (passer `status` à `approved`) + notification e-mail à chaque nouvel avis (Supabase webhook → Netlify Function → e-mail). Documente la procédure en 5 étapes dans le guide.
- Alternative sans base de données : Netlify Forms (avec fichier) + copie manuelle des avis validés dans `src/data/reviews.json`. Implémente l'option Supabase, documente l'alternative.

### 7.4 Affichage
- Note moyenne à une décimale + nombre d'avis + étoiles partielles.
- Cartes : avatar (photo ou initiales sur fond sable), prénom + initiale, étoiles, date relative (« il y a 3 jours »), création commandée, texte, photo du plat cliquable (lightbox).
- Tri : récents d'abord. Bouton « Voir plus » (pagination par 6).
- **Pas de balisage `AggregateRating` / `Review` en données structurées** (Google ignore les avis auto-hébergés sur l'organisation et cela peut être perçu comme manipulatoire).

## 8. WHATSAPP ET MESURE

- `src/config/site.ts` centralise : `whatsappNumber` (**[À FOURNIR], ne jamais inventer**, format international sans « + »), `instagramUrl`, `tiktokUrl`, `domain`, `siteName`.
- Fonction `buildWhatsAppLink(product?)` qui renvoie `https://wa.me/${numero}?text=${encodeURIComponent(message)}`.
  - Produit : « Bonjour WITISUSHI, je souhaite commander 6 pièces de Crunchy Truite Avocat. »
  - Général : « Bonjour WITISUSHI, je souhaite passer une commande. »
- Si le numéro n'est pas configuré : boutons désactivés et visiblement marqués en staging (bannière « Numéro WhatsApp à configurer »), jamais de faux lien.
- **Mesure** : Plausible ou Umami (sans cookie, donc pas de bannière). Événements `whatsapp_click` avec `{ product, placement: hero|card|steps|floating|footer }`, `review_submit`, `review_open`.

## 9. STACK TECHNIQUE

- **Astro 5** (sortie statique, îlots JS minimes), CSS natif avec custom properties (pas de framework CSS lourd), TypeScript, GSAP, Lenis. Déploiement **Netlify** + Netlify Functions pour les avis.
- Si l'environnement de génération impose React ou Next.js, garde la même structure, les mêmes tokens et les mêmes données.

```
src/
├─ components/   (Header, Hero, ProductCard, ReviewCard, ReviewForm, StarRating, ...)
├─ sections/     (Hero, Concept, Signatures, SavoirFaire, HowToOrder, Reviews, Social, Footer)
├─ data/         products.json · reviews.json (fallback)
├─ content/      fr.json (tous les textes, champs [À VALIDER] marqués)
├─ config/       site.ts
├─ lib/          whatsapp.ts · analytics.ts · motion.ts · supabase.ts · image.ts
├─ styles/       tokens.css · base.css · typography.css · motion.css
└─ pages/        index.astro · avis.astro · mentions-legales.astro · 404.astro
netlify/functions/ submit-review.ts
public/assets/   (kit fourni)
```

## 10. SEO, PARTAGE, PWA

- `<title>` : « WITISUSHI — Sushi au manioc & vivriers ivoiriens » **[À VALIDER]**. Meta description ≤ 155 caractères **[À VALIDER]**.
- Open Graph + Twitter Card avec `og/og-witisushi-1200x630.jpg`. `lang="fr"`, canonical.
- JSON-LD : `Organization` uniquement (nom, logo, sameAs réseaux). **Aucun `Person`, aucun `founder`.** **Pas** de `Restaurant` avec adresse ou horaires (non confirmés).
- `sitemap.xml`, `robots.txt` (staging en `noindex`), `site.webmanifest` (icônes 180/512/1024, `theme_color #3A1F0F`, `background_color #F7E9D8`), favicon SVG + PNG.

## 11. PERFORMANCE ET ACCESSIBILITÉ (critères bloquants)

- Lighthouse mobile ≥ 90 partout. LCP < 2 s en 4G simulée, CLS < 0,05, INP < 200 ms.
- Budget : JS initial ≤ 90 Ko gzip (motion chargé après), CSS ≤ 30 Ko, image hero ≤ 160 Ko.
- Images : `<picture>` WebP (et AVIF si possible), `srcset` 480/800/1280, `width`/`height` explicites, `loading="lazy"` partout sauf le hero.
- WCAG 2.2 AA : contrastes du §3.1, HTML sémantique, un seul H1, lien d'évitement, focus visible (anneau orange 2 px + offset), menu mobile avec piège de focus et Échap, cibles tactiles ≥ 44 px, `alt` descriptifs.
- Tests : iPhone SE 375 px, iPhone 15 393 px, Android 412 px, iPad 768/1024 px, desktop 1440/1920 px. Safari iOS, Chrome Android, Firefox.

## 12. CONTENU ET INTERDITS

Tout texte non confirmé porte **[À VALIDER]** dans `fr.json`. En staging, ces textes sont surlignés en jaune via `?draft=1`.

Ne jamais inventer : adresse, téléphone, horaires, disponibilité, livraison, zones, délais, témoignages, chiffres (« +1000 clients »), récompenses, promesses santé ou nutrition (ex. digestion).
Ne jamais : afficher le nom ou une photo du chef (même en `alt`, en meta ou dans le code) · nommer son employeur ou son établissement · utiliser un visage IA ou une photo d'archive de personne · présenter une image générée comme un vrai produit · afficher le logo ou les couleurs de Meem · ajouter un paiement en ligne, un espace client ou un blog.

## 13. AUTO-CONTRÔLE AVANT LIVRAISON

- [ ] Toutes les couleurs viennent des tokens, tous les contrastes sont conformes.
- [ ] Le logo est utilisé uniquement via les SVG officiels.
- [ ] Chaque bouton WhatsApp ouvre le bon message (testé pour les 4 produits + les CTA généraux).
- [ ] L'avis passe en `pending`, est invisible avant validation et visible après. Le spam est bloqué. L'EXIF est supprimé.
- [ ] `prefers-reduced-motion` est respecté. Le site est lisible sans JS.
- [ ] Le nom et le visage du chef n'apparaissent nulle part (recherche dans tout le code).
- [ ] Aucun contenu inventé. Tous les [À VALIDER] sont listés.
- [ ] Lighthouse mobile ≥ 90. Tests responsive OK.

## 14. LIVRABLES

1. Site déployé sur **staging Netlify** (sous 72 h), mise en ligne avant J10, sous réserve des accès et validations.
2. Code propre et commenté + `README.md` (installation, variables d'environnement, déploiement).
3. `GUIDE_MODIFICATION.md` : changer un prix, ajouter un produit, remplacer une photo, modifier un texte, **valider ou refuser un avis**, changer le numéro WhatsApp. Écrit pour un non-développeur.
4. `ELEMENTS_MANQUANTS.md` (voir §15).
5. `RAPPORT_TESTS.md` : appareils, navigateurs, scores Lighthouse, captures.

## 15. AVANT DE CODER

Pose **une seule série de questions groupées**, uniquement sur ce qui bloque vraiment, puis démarre avec des placeholders pour tout le reste. Éléments connus comme manquants :
- Numéro WhatsApp, liens Instagram et TikTok, nom de domaine.
- Orthographe officielle : WITISUSHI ou WITI SUSHI.
- Validation finale du logo (la charte est « pour validation »).
- Photos des 4 produits (une seule fournie : laquelle est-ce ?), photos d'ingrédients et de préparation sans visage, motif du packaging.
- Accroche, textes du concept et du savoir-faire, descriptions produits.
- Prix d'appel « à partir de 50 MAD » : à confirmer ou supprimer.
- Accès Netlify et Supabase, e-mail de notification des avis, informations pour les mentions légales (éditeur, hébergeur).


## 16. RÈGLES DE TRAVAIL DANS CE DÉPÔT (Claude Code)

- Travaille par étapes, une par session si besoin : 1) plan + tokens, 2) structure Astro + layout, 3) Hero + motion, 4) Concept + Signatures, 5) Savoir-faire + Commander, 6) système d'avis (front + Supabase + Netlify Function), 7) SEO/PWA, 8) tests et docs.
- Après chaque étape : `npm run build` sans erreur, puis vérifie le rendu (Playwright, captures 375 px et 1440 px) avant de passer à la suivante.
- Commits git petits et explicites à chaque étape terminée.
- Ne modifie jamais les fichiers de `public/assets/brand/` et `public/assets/icons/`.
- Secrets (clés Supabase service, Turnstile secret) uniquement dans `.env` (jamais commité) et dans les variables Netlify. Fournis un `.env.example`.
- Tiens `docs/ELEMENTS_MANQUANTS.md` à jour au fil du travail.
