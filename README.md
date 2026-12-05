# WITISUSHI — site officiel

Site éditorial de la marque WITISUSHI (créations sushi au manioc et aux produits vivriers), conçu pour convertir chaque visite en **commande WhatsApp**.

- **Brief de référence** : [`CLAUDE.md`](CLAUDE.md)
- **Modifier le site sans coder** : [`GUIDE_MODIFICATION.md`](GUIDE_MODIFICATION.md)
- **Ce qui manque encore** : [`docs/ELEMENTS_MANQUANTS.md`](docs/ELEMENTS_MANQUANTS.md)
- **Tests et scores** : [`docs/RAPPORT_TESTS.md`](docs/RAPPORT_TESTS.md)

## Stack

Astro 5 (sortie statique) · CSS natif à custom properties · TypeScript · GSAP 3 (ScrollTrigger, SplitText) · Lenis · Netlify (+ Functions) · Supabase (avis).

Le JavaScript initial pèse environ 3 Ko gzip. Le moteur de motion (GSAP + Lenis, environ 56 Ko gzip) est importé **après** le premier rendu, et jamais quand le visiteur a demandé moins d'animations. Sans JavaScript, le site reste entièrement lisible.

## Installation

```bash
npm install
```

```bash
npm run dev
```

Ouvre http://localhost:4321. En développement local (`npm run dev`) uniquement, ajoutez `?draft=1` pour surligner les textes à valider. Le site compilé (Netlify) n'affiche jamais ce mode, ni aucun avis d'exemple.

```bash
npm run build
```

```bash
npm run preview
```

### Autres scripts

| Commande | Rôle |
|---|---|
| `npm run fonts` | Recopie les polices woff2 (sous-ensemble latin) depuis `@fontsource` vers `public/fonts/` |
| `npm run qr` | Régénère `public/assets/qr-avis.svg` vers `<PUBLIC_SITE_URL>/avis` |
| `npm test` | Tests navigateur (liens WhatsApp, formulaire, EXIF, sans JS, mouvement réduit, menu, débordements) sur un serveur lancé avec `npm run preview` |
| `npm run test:screens` | Captures par section (`docs/screenshots/`) |

## Variables d'environnement

Copiez `.env.example` en `.env` en local, et saisissez les mêmes clés dans **Netlify → Site configuration → Environment variables**. Le fichier `.env` n'est jamais commité.

| Variable | Public ? | Rôle |
|---|---|---|
| `PUBLIC_SITE_URL` | oui | Domaine final (canonical, sitemap, Open Graph) |
| `PUBLIC_WHATSAPP_NUMBER` | oui | Remplace le numéro de `src/config/site.ts` si défini |
| `PUBLIC_INSTAGRAM_URL`, `PUBLIC_TIKTOK_URL`, `PUBLIC_FACEBOOK_URL` | oui | Réseaux sociaux (icônes du pied de page et du menu digital) |
| `PUBLIC_STAGING` | oui | `true` = `noindex` + bannières ; **`false` en production** |
| `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` | oui | Lecture des avis approuvés (protégée par RLS) |
| `PUBLIC_TURNSTILE_SITE_KEY` | oui | Widget anti-spam |
| `PUBLIC_PLAUSIBLE_DOMAIN` | oui | Mesure d'audience sans cookie (vide = désactivée) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | **secret** | Écriture des avis (Netlify Function) |
| `TURNSTILE_SECRET_KEY` | **secret** | Vérification anti-spam côté serveur |
| `IP_HASH_SALT` | **secret** | Hachage des IP pour la limite de 3 avis par jour |
| `RESEND_API_KEY`, `REVIEW_NOTIFY_TO`, `REVIEW_NOTIFY_FROM` | **secret** | E-mail à chaque nouvel avis |
| `REVIEW_WEBHOOK_SECRET` | **secret** | Secret partagé avec le webhook Supabase |
| `NETLIFY_BUILD_HOOK` | **secret** | URL du build hook Netlify, appelée par le bouton « Publier » du back office |

## Déploiement Netlify

1. Netlify → *Add new site* → *Import from Git* → choisir ce dépôt. La configuration est lue dans `netlify.toml` (build `npm run build`, dossier `dist`, fonctions dans `netlify/functions`).
2. Saisir les variables ci-dessus. Sur le staging, garder `PUBLIC_STAGING=true`.
3. Mise en production : `PUBLIC_STAGING=false`, `PUBLIC_SITE_URL=https://<domaine>`, brancher le domaine, puis lancer `npm run qr` et committer le nouveau QR code.

## Avis clients : mise en place de Supabase

1. Créer un projet Supabase (offre gratuite). Dans **SQL Editor**, exécuter [`supabase/schema.sql`](supabase/schema.sql). Il crée la table `reviews`, les règles RLS, les droits par colonne et le bucket `review-photos` (WebP, 1,5 Mo maximum).
2. **Project Settings → API** : copier l'URL, la clé `anon` (publique) et la clé `service_role` (secrète) dans Netlify.
3. Cloudflare Turnstile : créer un widget pour le domaine, puis copier la *site key* et la *secret key*.
4. Notification e-mail : **Database → Webhooks → Create** : table `reviews`, événement `INSERT`, méthode POST vers `https://<domaine>/.netlify/functions/review-notify`, en-tête `x-webhook-secret: <REVIEW_WEBHOOK_SECRET>`. Pour l'envoi, créer un compte Resend et vérifier le domaine d'expédition.
5. Modération : voir [`GUIDE_MODIFICATION.md`](GUIDE_MODIFICATION.md#valider-ou-refuser-un-avis).

Garanties de sécurité :
- Un avis arrive toujours en `pending`. Le public ne lit que les avis `approved`, et ne peut ni modifier ni supprimer quoi que ce soit.
- Anti-spam : honeypot, jeton Turnstile vérifié côté serveur, et au plus 3 envois par IP sur 24 h (IP hachée et salée, jamais stockée en clair).
- Les photos sont ré-encodées en WebP 1200 px (qualité 0,8) dans le navigateur, ce qui supprime les métadonnées EXIF et GPS. Le serveur re-vérifie la signature WebP et le poids.

**Alternative sans base de données** : remplacer l'envoi par un formulaire Netlify Forms (avec fichier), puis recopier à la main les avis validés dans `src/data/reviews.json` (format : `display_name`, `rating`, `created_at`, `product_id`, `comment`, `photo_url`). La section les affiche automatiquement au prochain déploiement.

## Back office (`/admin`)

Page privée (non indexée) pour modérer les avis, modifier la carte (prix, textes, photos, ordre, nouvelles créations) et partager le lien d'avis.

1. Dans **SQL Editor**, exécuter [`supabase/admin.sql`](supabase/admin.sql) après `schema.sql`. Il crée les tables `admins` et `products`, les règles RLS (seuls les admins écrivent) et le bucket `product-photos`.
2. Créer le compte : Supabase → **Authentication → Users → Add user** (e-mail + mot de passe). Les inscriptions publiques sont désactivées.
3. Le déclarer admin : `insert into public.admins (user_id) select id from auth.users where email = '<e-mail>';`
4. Netlify → **Site configuration → Build & deploy → Build hooks** : créer un hook, puis copier son URL dans `NETLIFY_BUILD_HOOK`.
5. Le site étant statique, la carte est lue dans Supabase **au build** : les changements de carte apparaissent après « Publier » (1 à 2 minutes). Les avis validés, eux, apparaissent tout de suite. Si Supabase n'est pas configuré, le build utilise `src/data/products.json`.

Test de bout en bout : `ADMIN_EMAIL=… ADMIN_PASSWORD=… node tests/admin-e2e.mjs` (aperçu lancé sur le port 4321).

## Arborescence

```
src/
├─ components/   Button, WhatsAppButton, Eyebrow, SectionTitle, ProductCard, PhotoPlaceholder, StepCard,
│                ReviewCard, StarRating, ReviewForm, Drawer, Marquee, Header (+ menu mobile),
│                FloatingWhatsApp, Toast, BrushStroke, Intro, Logo, StagingBanner, LegalPage, Icon
├─ sections/     Hero, Concept, Signatures, SavoirFaire, HowToOrder, Reviews, Social, Footer
├─ layouts/      BaseLayout (SEO, Open Graph, JSON-LD Organization, amorçage)
├─ data/         products.json (source unique de la carte) · reviews.json (repli)
├─ content/      fr.json (tous les textes) · i18n.ts
├─ config/       site.ts (WhatsApp, réseaux, domaine, ville)
├─ lib/          whatsapp.ts · analytics.ts · motion.ts · image.ts
├─ scripts/      main.ts (JS initial) · motion/index.ts (GSAP + Lenis) · reviews.ts · review-form.ts
├─ styles/       tokens.css · base.css · typography.css · motion.css
└─ pages/        index · avis · mentions-legales · confidentialite · 404 · robots.txt · sitemap.xml
netlify/functions/  submit-review.ts · review-notify.ts
supabase/           schema.sql
public/assets/      kit de marque (ne jamais modifier brand/ ni icons/)
```

## Mesure (Plausible)

Événements envoyés : `whatsapp_click` `{ product, placement }` (placements : `hero`, `card`, `steps`, `floating`, `footer`, `header`, `menu`), `review_open`, `review_submit` `{ rating }`. Ajoutez `?debug` à l'URL pour les voir dans la console.
