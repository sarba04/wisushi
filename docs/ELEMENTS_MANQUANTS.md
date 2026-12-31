# Éléments manquants — WITISUSHI

Dernière mise à jour : 2026-12-05 (refonte « manioc » : hero en diapositives, ouverture animée). Ce fichier est tenu à jour à chaque étape.

## Demandes du client du 13 déc. 2026
- ✅ **Photo du hero horizontale.** À la demande du client, le hero garde la photo des mains qui étalent l'attiéké : vue de dessus tournée d'un quart de tour (format horizontal, pleine résolution), étalonnage d'origine. Une version « mains gantées » reste possible (prompt prêt : `docs/PROMPTS_IA.md` § 10). L'aperçu de partage montre le plateau de rolls.
- ✅ Le sceau rond (`12_badge_sceau.svg`, format « sticker ») n'est plus utilisé nulle part (hero, savoir-faire, avis, pied de page).
- ⛔ **Personnages fictifs « responsables du restaurant » : en attente de décision.** Non réalisés : un visage généré présenté comme un vrai responsable induirait les clients en erreur, et les mentions légales doivent nommer l'éditeur réel. Alternatives proposées au client (voir compte rendu).

Légende : ⛔ bloquant pour la mise en ligne · ⚠️ nécessaire avant validation finale · ℹ️ souhaitable

## Refonte « manioc » (5 déc. 2026) : ce qui reste à fournir
- ⚠️ **Photo réelle de manioc pour le hero.** Le téléchargement depuis les banques d'images est bloqué dans l'environnement de développement. Le hero est horizontal et plein cadre (voir demandes du 13 déc.) ; l'ouverture dessine une racine en grains (illustration, pas une photo). Dès que `public/assets/photos/manioc-hero-*.webp` existe (`python3 scripts/etalonner-photo.py <photo> manioc-hero`), l'ouverture l'utilise automatiquement. Pas de manioc généré. Voir `docs/PROMPTS_IA.md`.
- ⚠️ **Liens TikTok et Facebook** : `PUBLIC_TIKTOK_URL`, `PUBLIC_FACEBOOK_URL` (Instagram : reçu et en place). Les icônes sont déjà affichées (pied de page, menu digital), inactives tant que le lien manque.
- ✅ Accroche, sous-titre et étiquette « 1er créateur au monde de sushis au manioc » du hero : textes fournis par le client (31 déc. 2026).
- ⚠️ **Justificatif du « 1er créateur au monde »** (et de « meilleures variétés … au monde ») : à conserver par le client (date des premières créations, dépôt, article…). L'étiquette est une affirmation de la marque, pas une certification d'un organisme.
- ℹ️ Les vraies photos de `public/assets/photos/` ont été étalonnées (lumière studio chaude, fonds neutralisés) sans modifier le contenu des assiettes. Originaux dans l'historique git (commit précédant « Hero manioc »).

## ✅ Reçu
- Numéro WhatsApp de commande : **+33 6 79 74 60 18** (`33679746018`, dans `src/config/site.ts`).
- Ville : **Marrakech** (footer, mentions légales, JSON-LD `addressLocality`). Aucune adresse précise ni zone de livraison n'est affichée.

## 1. Kit de marque : ✅ reçu (Google Drive, dossier `WITISUSHI_SITE_ASSETS`)

Les fichiers officiels sont en place, copiés sans aucune modification :
- `public/assets/brand/` : 01 à 12, y compris `07_monochrome_noir.svg` et `08_monochrome_blanc.svg` (en réserve) ;
- `public/assets/icons/` : favicons SVG et PNG, icône d'application ;
- `public/assets/products/` : `sushi-01-480/800/1280.webp` (52 Ko en 800 px, sous le budget de 160 Ko) ;
- `public/assets/og/og-witisushi-1200x630.jpg` ;
- `public/assets/tokens.css` : version officielle, identique aux 5 couleurs du brief.

Adaptations faites sans toucher aux logos :
- Il n'existe pas de **monogramme seul en ivoire**. Le filigrane des placeholders photo utilise `icons/app_WITISUSHI.svg` à 12 % d'opacité, et l'intro utilise `05_ivoire_sur_brun-transparent.svg`. ℹ️ Un monogramme ivoire seul reste souhaitable.
- Le sceau `12_badge_sceau.svg` est brun sur fond transparent. Sur les sections brunes, il est posé sur une pastille ivoire pour rester lisible, sans être recoloré.
- La photo `sushi-01` est **en paysage** (1280 × 886). Elle est recadrée en `object-fit: cover` : 4:3 (mobile) et 3:2 (ordinateur) sur la carte, gros plan 4:5 dans Savoir-faire. Pour les prochaines photos produit, un format paysage 4:3 bien centré sur le plat est idéal.

### `public/assets/qr-avis.svg` ⚠️
Généré vers `https://witisushi.netlify.app/avis` (domaine provisoire). **À régénérer** avec `PUBLIC_SITE_URL=https://<domaine> npm run qr` dès que le domaine est connu.

### Vidéo produit ✅ reçue (WhatsApp, 3 déc. 2026)
- Boucle muette du Hero : `public/assets/video/hero-loop.webm` (116 Ko) et `hero-loop.mp4` (175 Ko). Elle n'est chargée qu'après le chargement de la page, et jamais en mouvement réduit ni en mode économie de données.
- Image extraite de la vidéo : `public/assets/products/sushi-02-480/800/1280.webp`. Elle sert d'image principale du Hero et de visuel « Le dressage » dans Savoir-faire.
- ⚠️ **Quel produit montre cette vidéo ?** Elle n'est associée à aucune ligne de la carte tant que ce n'est pas confirmé. Légende provisoire : « Création signature WITISUSHI ».

## 2. Visuels non fournis
- ⚠️ Photos des 3 autres produits (Crunchy Thon Avocat, Makis Thon Frit Avocat, Makis Truite Frite Avocat). Emplacement brandé (monogramme, « Création signature », sans mention « photo à venir ») en attendant. Ajout direct dans `/admin` → Carte.
- ⚠️ Descriptions courtes des 4 créations (ingrédients, goût) : **non inventées**, champ vide = masqué. À saisir dans `/admin` → Carte.
- ⚠️ **Quel produit montre `sushi-01` ?** Elle est associée à Crunchy Truite Avocat (Planche I) et utilisée dans le Hero ; la légende « Planche I — Crunchy Truite Avocat » est à confirmer.
- ✅ Visuels d'ambiance fournis (images générées, sans plat ni visage) : `public/assets/ambiance/`. Savoir-faire : le poste (`craft-poste`), la matière, le geste (mains), le dressage (ardoise vide). Concept : plantain et manioc, farine de manioc, trait de sauce, baguettes. Suivez-nous : sésame, avocat. Texture kraft en relief sur les fonds bruns (Savoir-faire, pied de page). Ils ne sont jamais présentés comme une création WITISUSHI.
- ℹ️ De vraies photos de l'atelier (sans visage) pourront remplacer ces visuels : même nom de fichier dans `public/assets/ambiance/` (480, 800 et 1280 px, WebP).
- ⚠️ Textes [À VALIDER] ajoutés : les trois gestes du Savoir-faire (`craft.gestures`).
- ℹ️ Motif du packaging (slot `--pattern-url` prévu dans `src/styles/tokens.css`, non inventé).
- ℹ️ 6 visuels Instagram / TikTok (section « Suivez-nous »).

## 3. Informations
- ⛔ Nom de domaine (canonical, sitemap, Open Graph, QR code).
- ⚠️ URL TikTok et Facebook (icônes inactives d'ici là). Instagram : reçu. Section « Suivez-nous » de l'accueil masquée (`showSocialSection` dans `src/config/site.ts`), visuels à revoir.
- ⚠️ Livraison ou retrait, zones, horaires, moyens de paiement, frais éventuels : **non publiés** (non confirmés). Le site dit qu'ils sont précisés sur WhatsApp (section « Bon à savoir » et tiroir « Ma commande »).
- ⚠️ Orthographe officielle : WITISUSHI ou WITI SUSHI (WITISUSHI utilisé, comme sur le logo).
- ⚠️ Validation finale du logo (charte « pour validation »).
- ⚠️ Prix d'appel « à partir de 50 MAD » : **non affiché** (aucun produit à ce prix). À confirmer ou abandonner.
- ⛔ Mentions légales : raison sociale, siège, RC/ICE/IF, directeur·rice de publication (champs surlignés sur `/mentions-legales`).
- ⚠️ Politique de confidentialité : durée de conservation des avis, validation juridique (loi 09-08, CNDP).
- ⚠️ E-mail de réception des notifications d'avis.

## 4. Accès et clés (à saisir dans Netlify, jamais dans le code)
- ⛔ Netlify (compte ou invitation sur l'équipe).
- ✅ Supabase : projet créé, `schema.sql` et `admin.sql` appliqués, inscriptions fermées. Reste : saisir `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` dans Netlify.
- ✅ Compte admin du back office créé. ⛔ `NETLIFY_BUILD_HOOK` (bouton « Publier »).
- ⛔ Turnstile (Cloudflare) : optionnel pour ouvrir les avis, recommandé contre le spam (`PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`).
- ⛔ Cloudflare Turnstile : `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.
- ⚠️ Resend (e-mail) : `RESEND_API_KEY`, `REVIEW_NOTIFY_FROM` (domaine vérifié), `REVIEW_NOTIFY_TO`.
- ℹ️ Plausible : `PUBLIC_PLAUSIBLE_DOMAIN` (vide = pas de mesure).

## 5. Textes [À VALIDER] (dans `src/content/fr.json`)
Visibles surlignés en jaune avec `?draft=1`, en développement local uniquement (`npm run dev`). Pour valider : supprimer le préfixe `[À VALIDER] ` dans `fr.json`.

| Clé | Texte provisoire |
|---|---|
| `meta.title` | WITISUSHI — Sushi au manioc, à Marrakech |
| `meta.description` | Des sushis où l'attiéké, semoule de manioc, remplace le riz. Découvrez la carte, puis commandez en un message WhatsApp. |
| `hero.maniocAlt` | Racines de manioc fraîches, dont une coupée qui laisse voir sa chair blanche (à ajuster selon la vraie photo) |
| `hero.folio` | Carnet n° 01 |
| `order.ticketNote` | Le total est indicatif : nous le confirmons avec vous sur WhatsApp. |
| `concept.title` | Une autre façon de *goûter* le sushi. |
| `concept.manifesto` | Le manioc et les produits vivriers méritent leur place à la grande table. Nous les prenons au sérieux : ils deviennent la matière d'une création précise, généreuse et ouverte sur le monde. |
| `concept.pillars[0].text` | Nos créations partent d'un répertoire : celui des marchés et des tables où le manioc et les vivriers font partie du quotidien. |
| `concept.pillars[1].text` | Le manioc et les produits vivriers ne sont pas un décor : ils entrent dans la construction même de chaque pièce. |
| `concept.pillars[2].text` | Chaque création est pensée comme une composition : des textures, des contrastes, un équilibre. |
| `concept.pillars[3].text` | Les codes du sushi offrent un langage commun pour faire voyager une cuisine qui mérite d'être connue. |
| `marquee.words[0]` | manioc |
| `marquee.words[1]` | vivriers |
| `marquee.words[2]` | savoir-faire |
| `marquee.words[3]` | création |
| `signatures.title` | Nos créations *signatures*. |
| `signatures.intro` | Quatre pièces pour entrer dans l'univers WITISUSHI. Chacune se commande en un geste. |
| `signatures.comingSoon` | Gamme complète à venir. |
| `craft.title` | La main, *le temps*, / la précision. |
| `craft.text` | Derrière chaque pièce, une cuisine signée par notre chef : le respect du produit, la précision du geste japonais. Rien n'est laissé au hasard, du choix de la matière au dressage. |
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

## Refonte visuelle premium : nouveaux textes [À VALIDER]

| Clé (fr.json) | Texte proposé |
|---|---|
| `interlude.quote` | La précision du geste, / *la générosité* de la matière. |
| `footer.statement` | Votre prochaine création / est *à un message*. |

- ℹ️ Le slogan « La terre ivoirienne, roulée avec précision » n'est pas rétabli : le client a demandé de retirer les références à la Côte d'Ivoire. Le titre actuel est « Le sushi, roulé *au manioc*. ».
- ℹ️ Pas de jaune doré ajouté : la charte limite la palette aux tons brun, orange, ivoire et sable (§3.1).
- ⚠️ Les 3 créations sans photo affichent une « page de titre » claire (monogramme, numéro, « Création signature ») : à remplacer par les vraies photos dans `/admin` → Carte.


## Nouvelle base de l'accueil (menu simple + vraies photos)
- [x] Vignettes de la carte : visuels « Creative Studio » fournis par le client pour chaque création (images générées, utilisées sans mention à la demande du client, contrairement à la règle §3.5 du brief). À remplacer par de vraies photos dès que possible.
- [ ] ⚠️ Rolls de gambas et nori-attiéké-avocat apparaissent dans « En images » mais pas à la carte : nom + prix pour les ajouter, ou les retirer.
- [ ] Valider le titre du hero (« Le sushi, réinventé par la matière »), les légendes de « En images », le texte du savoir-faire et le manifeste (`fr.json` → `hero`, `galerie`, `geste`, `manifeste`).

## Avis clients en ligne
- [ ] ⛔ Netlify : ajouter la variable SUPABASE_SERVICE_ROLE_KEY (Supabase → Project Settings → API → clé service_role), puis redéployer. Sans elle, le serveur répond « non configuré » et aucun avis n'est enregistré.

## Photos « coffret » de la galerie (ajoutées à la demande du client)

Les deux photos `coffret-makis` et `coffret-rolls-frits` (section « Telles qu'elles sont servies ») sont générées par IA.
Le logo imprimé sur la boîte a été **redessiné par l'IA** : « Witisushi » en minuscules, monogramme WT déformé, motif de boîte inventé.
Il ne correspond pas au logo officiel. À remplacer par :
- de vraies photos du coffret, ou
- une boîte générée **sans aucun texte ni logo**, sur laquelle on appose ensuite le logo officiel (SVG) en perspective.
