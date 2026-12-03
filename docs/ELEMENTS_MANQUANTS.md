# Éléments manquants — WITISUSHI

Dernière mise à jour : 2026-12-03 (étape 0). Ce fichier est tenu à jour à chaque étape.

Légende : ⛔ bloquant pour la mise en ligne · ⚠️ nécessaire avant validation finale · ℹ️ souhaitable

## 1. Fichiers du kit de marque (placeholders « À REMPLACER »)

Le dossier `public/assets/` **n'existait pas** dans le dépôt. Chaque fichier ci-dessous est un **placeholder** (cadre pointillé + mention « À REMPLACER »), jamais un faux logo. Il suffit de déposer le fichier officiel **sous le même nom** pour le remplacer.

### `public/assets/brand/` ⛔
| Fichier | Usage prévu |
|---|---|
| `01_logo_vertical.svg` | footer, page /avis |
| `02_logo_horizontal.svg` | header desktop |
| `03_monogramme_WT.svg` | header mobile, loader, filigrane |
| `04_brun_sur_ivoire.svg` · `04_brun_sur_ivoire-transparent.svg` | version principale |
| `05_ivoire_sur_brun.svg` · `05_ivoire_sur_brun-transparent.svg` | sections sombres |
| `06_blanc_sur_orange.svg` · `06_blanc_sur_orange-transparent.svg` | bloc CTA orange |
| `09_logotype_seul.svg` | wordmark seul |
| `10_compact.svg` | version compacte |
| `11_dynamique.svg` | version dynamique |
| `12_badge_sceau.svg` | sceau décoratif (Savoir-faire, Avis, footer) |

Note : la numérotation saute `07` et `08` : à confirmer (fichiers absents du kit ou volontairement exclus ?).

### `public/assets/icons/` ⛔
`favicon_WITISUSHI.svg`, `favicon-16.png`, `favicon-32.png`, `favicon-180.png`, `favicon-512.png`, `app-icon-1024.png`, `app_WITISUSHI.svg`

### `public/assets/products/` ⛔
`sushi-01-480.webp`, `sushi-01-800.webp`, `sushi-01-1280.webp` : la seule vraie photo produit annoncée. Placeholders au ratio 4:5.

### `public/assets/og/` ⚠️
`og-witisushi-1200x630.jpg` : image de partage réseaux sociaux.

### `public/assets/tokens.css` ⚠️
Recréé à partir du §3.1 du brief (5 couleurs de base + nuances tonales + `--orange-text` #AB4B02, 4,71:1 sur ivoire). À comparer avec le `tokens.css` officiel dès qu'il est fourni.

### À générer plus tard par nous
- `public/assets/qr-avis.svg` : QR code vers `https://[domaine]/avis` (attend le nom de domaine).

## 2. Visuels non fournis
- ⚠️ Photos des 3 autres produits (Crunchy Thon Avocat, Makis Thon Frit Avocat, Makis Truite Frite Avocat). Placeholder brandé en attendant.
- ⚠️ Quel produit montre `sushi-01` ? (supposé Crunchy Truite Avocat, à confirmer)
- ℹ️ Photos d'ingrédients (manioc, vivriers), de préparation **sans visage** et de dressage.
- ℹ️ Motif du packaging (slot `--pattern-url` prévu, non inventé).
- ℹ️ Visuels Instagram / TikTok pour la section « Suivez-nous ».

## 3. Informations
- ⛔ Numéro WhatsApp (format international sans « + »).
- ⚠️ URL Instagram, URL TikTok.
- ⛔ Nom de domaine.
- ⚠️ Orthographe officielle : WITISUSHI ou WITI SUSHI (le logo fait foi en attendant).
- ⚠️ Validation finale du logo (charte « pour validation »).
- ⚠️ Prix d'appel « à partir de 50 MAD » : à confirmer ou supprimer (non affiché en attendant).
- ⛔ Mentions légales : éditeur (raison sociale, statut, adresse, ICE/RC si applicable), directeur de publication, hébergeur.
- ⚠️ E-mail de réception des notifications d'avis.

## 4. Accès
- ⛔ Netlify (compte ou invitation sur l'équipe).
- ⛔ Supabase (projet créé, ou accès pour le créer).
- ⚠️ Cloudflare Turnstile (site key + secret).
- ℹ️ Plausible ou Umami (choix + compte).

## 5. Textes [À VALIDER]
Tous les textes provisoires seront marqués `[À VALIDER]` dans `src/content/fr.json` et listés ici à l'étape 2 : accroche du Hero, sous-titre, manifeste et 4 blocs du Concept, texte Savoir-faire, descriptions produits, mots du Marquee, mention « Gamme complète à venir », `<title>` et meta description.
