# Éléments manquants — WITISUSHI

Dernière mise à jour : 2026-12-03 (étapes 1 à 8). Ce fichier est tenu à jour à chaque étape.

Légende : ⛔ bloquant pour la mise en ligne · ⚠️ nécessaire avant validation finale · ℹ️ souhaitable

## ✅ Reçu
- Numéro WhatsApp de commande : **+212 6 19 48 43 81** (`212619484381`, dans `src/config/site.ts`).
- Ville : **Marrakech** (footer, mentions légales, JSON-LD `addressLocality`). Aucune adresse précise ni zone de livraison n'est affichée.

## 1. Fichiers du kit de marque (placeholders « À REMPLACER »)

Le dossier `public/assets/` **n'existait pas** dans le dépôt. Chaque fichier ci-dessous est un **placeholder** (cadre pointillé + « À REMPLACER »), jamais un faux logo. Il suffit de déposer le fichier officiel **sous le même nom** : le site le prend automatiquement.

### `public/assets/brand/` ⛔
| Fichier | Usage dans le site |
|---|---|
| `01_logo_vertical.svg` | page /avis |
| `02_logo_horizontal.svg` | header desktop |
| `03_monogramme_WT.svg` | header mobile, filigrane des placeholders photo |
| `04_brun_sur_ivoire(-transparent).svg` | version principale (réserve) |
| `05_ivoire_sur_brun-transparent.svg` | footer, menu mobile, **intro** |
| `06_blanc_sur_orange-transparent.svg` | bloc CTA orange |
| `09_logotype_seul.svg` · `10_compact.svg` · `11_dynamique.svg` | réserve |
| `12_badge_sceau.svg` | sceau tournant (Signatures, Savoir-faire, Avis, footer) |

Questions ouvertes :
- La numérotation saute `07` et `08` : fichiers absents ou volontairement exclus ?
- L'intro devait montrer le **monogramme** sur le rideau brun. Sans monogramme ivoire, on utilise `05_ivoire_sur_brun-transparent.svg` (on ne recolore jamais un logo). Une version **monogramme ivoire** est-elle disponible ?

### `public/assets/icons/` ⛔
`favicon_WITISUSHI.svg`, `favicon-16.png`, `favicon-32.png`, `favicon-180.png`, `favicon-512.png`, `app-icon-1024.png`, `app_WITISUSHI.svg`

### `public/assets/products/` ⛔
`sushi-01-480.webp`, `sushi-01-800.webp`, `sushi-01-1280.webp` (ratio 4:5 attendu, ≤ 160 Ko pour la 800). La seule vraie photo produit annoncée.

### `public/assets/og/` ⚠️
`og-witisushi-1200x630.jpg` : image de partage réseaux sociaux.

### `public/assets/tokens.css` ⚠️
Recréé à partir du §3.1 du brief. À comparer avec le `tokens.css` officiel dès qu'il est fourni.

### `public/assets/qr-avis.svg` ⚠️
Généré vers `https://witisushi.netlify.app/avis` (domaine provisoire). **À régénérer** avec `PUBLIC_SITE_URL=https://<domaine> npm run qr` dès que le domaine est connu.

## 2. Visuels non fournis
- ⚠️ Photos des 3 autres produits (Crunchy Thon Avocat, Makis Thon Frit Avocat, Makis Truite Frite Avocat). Placeholder brandé en attendant.
- ⚠️ **Quel produit montre `sushi-01` ?** Elle est associée à Crunchy Truite Avocat (Planche I) et utilisée dans le Hero ; la légende « Planche I — Crunchy Truite Avocat » est à confirmer.
- ℹ️ Photos sans visage : la matière (manioc, vivriers), le geste, le dressage (section Savoir-faire, 3 emplacements).
- ℹ️ Motif du packaging (slot `--pattern-url` prévu dans `src/styles/tokens.css`, non inventé).
- ℹ️ 6 visuels Instagram / TikTok (section « Suivez-nous »).

## 3. Informations
- ⛔ Nom de domaine (canonical, sitemap, Open Graph, QR code).
- ⚠️ URL Instagram, URL TikTok (vides = « Lien à venir »).
- ⚠️ Orthographe officielle : WITISUSHI ou WITI SUSHI (WITISUSHI utilisé, comme sur le logo).
- ⚠️ Validation finale du logo (charte « pour validation »).
- ⚠️ Prix d'appel « à partir de 50 MAD » : **non affiché** (aucun produit à ce prix). À confirmer ou abandonner.
- ⛔ Mentions légales : raison sociale, siège, RC/ICE/IF, directeur·rice de publication (champs surlignés sur `/mentions-legales`).
- ⚠️ Politique de confidentialité : durée de conservation des avis, validation juridique (loi 09-08, CNDP).
- ⚠️ E-mail de réception des notifications d'avis.

## 4. Accès et clés (à saisir dans Netlify, jamais dans le code)
- ⛔ Netlify (compte ou invitation sur l'équipe).
- ⛔ Supabase : projet + `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`.
- ⛔ Cloudflare Turnstile : `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.
- ⚠️ Resend (e-mail) : `RESEND_API_KEY`, `REVIEW_NOTIFY_FROM` (domaine vérifié), `REVIEW_NOTIFY_TO`.
- ℹ️ Plausible : `PUBLIC_PLAUSIBLE_DOMAIN` (vide = pas de mesure).

## 5. Textes [À VALIDER] (dans `src/content/fr.json`)
Visibles surlignés en jaune avec `?draft=1`. Pour valider : supprimer le préfixe `[À VALIDER] ` dans `fr.json`.

| Clé | Texte provisoire |
|---|---|
| `meta.title` | WITISUSHI — Sushi au manioc & vivriers ivoiriens |
| `meta.description` | Créations sushi au manioc et aux produits vivriers ivoiriens. Le savoir-faire culinaire de Côte d'Ivoire, à l'allure internationale. Commande WhatsApp. |
| `hero.title` | La terre ivoirienne, / *roulée* avec précision. |
| `hero.subtitle` | Des créations sushi qui font entrer le manioc et les produits vivriers de Côte d'Ivoire dans le langage de la gastronomie internationale. |
| `hero.folio` | Carnet n° 01 |
| `concept.title` | Une autre façon de *goûter* l'Afrique. |
| `concept.manifesto` | Le savoir-faire culinaire ivoirien mérite sa place à la grande table. Nous le prenons au sérieux : le manioc et les produits vivriers deviennent la matière d'une création précise, généreuse et ouverte sur le monde. |
| `concept.pillars[0].text` | Nos créations partent d'un répertoire : celui de la Côte d'Ivoire, de ses marchés et de ses tables. |
| `concept.pillars[1].text` | Le manioc et les produits vivriers ne sont pas un décor : ils entrent dans la construction même de chaque pièce. |
| `concept.pillars[2].text` | Chaque création est pensée comme une composition : des textures, des contrastes, un équilibre. |
| `concept.pillars[3].text` | Les codes du sushi offrent un langage commun pour faire voyager une cuisine qui mérite d'être connue. |
| `marquee.words[0]` | manioc |
| `marquee.words[1]` | vivriers |
| `marquee.words[2]` | savoir-faire ivoirien |
| `marquee.words[3]` | création |
| `signatures.title` | Nos créations *signatures*. |
| `signatures.intro` | Quatre pièces pour entrer dans l'univers WITISUSHI. Chacune se commande en un geste. |
| `signatures.comingSoon` | Gamme complète à venir. |
| `craft.title` | La main, *le temps*, / la précision. |
| `craft.text` | Derrière chaque pièce, une cuisine signée par notre chef : le respect du produit ivoirien, la précision du geste japonais. Rien n'est laissé au hasard, du choix de la matière au dressage. |
| `order.title` | Commander, *simplement*. |
| `order.steps[0].text` | Parcourez la carte et repérez la pièce qui vous appelle. |
| `order.steps[1].text` | Votre message est déjà rédigé : il ne reste qu'à l'envoyer. |
| `order.steps[2].text` | Nous vous répondons pour finaliser les détails ensemble. |
| `order.ctaTitle` | Votre prochaine commande commence ici. |
| `order.ctaText` | Un message, et nous nous occupons du reste. |
| `reviews.title` | La parole à *nos clients*. |
| `form.intro` | Quelques mots sur votre expérience WITISUSHI. Votre avis sera publié après validation. |
| `reviewPage.title` | Votre avis, notre fierté. |
| `reviewPage.intro` | Merci d'avoir goûté WITISUSHI. Dites-nous ce que vous en avez pensé : chaque avis est lu avec attention. |
| `social.title` | Les coulisses, *au quotidien*. |
| `notFound.title` | Cette page s'est *égarée*. |

