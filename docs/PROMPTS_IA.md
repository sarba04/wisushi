# Prompts IA et répartition des tâches

Ce document accompagne la refonte « manioc » du site : hero en diapositives, ouverture animée
(manioc → semoule → attiéké → sushi), accroche quoi / comment / pourquoi, photos étalonnées.
Les prompts ci-dessous sont prêts à copier dans l'outil d'IA (Arena ou autre).

---

## 1. Qui fait quoi

### Déjà fait sur le site

| Élément | Où | Détail |
|---|---|---|
| Accroche du hero | `src/content/fr.json` → `hero` | Titre « Le sushi, roulé *au manioc*. » + une phrase qui dit quoi, comment et pourquoi nous (`hero.subtitle` : l'attiéké remplace le riz, étalé à la main puis roulé par un chef diplômé ; commande en un message), sans étiquettes. Marqués [À VALIDER]. |
| Hero en panorama | `src/sections/HeroSimple.astro` | 5 diapositives : le manioc, puis les 4 créations de la carte. Chaque création est présentée **en perspective** (carte inclinée sur son propre fond flouté) avec son nom, ses pièces et son **prix réel**. Défilement toutes les ~4,5 s, volet panoramique et lent travelling. Bouton pause, pause au survol et au clavier. Pas de défilement automatique si l'appareil demande moins d'animations. |
| Ouverture animée | `src/components/Intro.astro`, `src/scripts/intro-gl.ts` (repli : `intro.ts`) | Une fois par visite, en 3D accélérée par la carte graphique : environ 40 000 grains (16 000 sur mobile), colorés et mis en relief à partir des **vraies photos**. Ils forment une racine de manioc, tombent en monticule de semoule (gravité), deviennent l'attiéké (gros plan réel), puis se recomposent en pivotant en une création de la carte, qui apparaît nette à sa place exacte. Ensuite le monogramme, puis le rideau remonte. ~6 s, « Passer » et Échap. Sans WebGL, une version 2D plus simple prend le relais. |
| Photos retouchées | `public/assets/photos/` | Les 7 vraies photos (rolls, plateau, gambas, attiéké…) ont reçu un étalonnage « studio chaud » : fonds bleutés neutralisés, ombres réchauffées, contraste doux, vibrance, vignette légère, netteté. Le contenu des assiettes n'est pas modifié. |
| Outil d'étalonnage | `scripts/etalonner-photo.py` | Applique le même traitement à toute nouvelle photo et l'exporte aux bonnes tailles (voir § 4). |
| Prix | `src/data/products.json` + Supabase | Crunchy Truite Avocat 120 DH · Crunchy Thon Avocat 160 DH · Makis Thon Frit Avocat 110 DH · Makis Truite Frite Avocat 95 DH (6 pièces chacun). Le hero, la carte et le menu digital lisent tous cette même source. |
| WhatsApp | `src/config/site.ts` | Numéro français +33 6 79 74 60 18 pour toutes les commandes. |
| Réseaux sociaux | `src/components/SocialLinks.astro` | Icônes Instagram, TikTok et Facebook dans le pied de page et le menu digital. Elles restent grisées (sans faux lien) tant que les adresses ne sont pas fournies. |
| Références ivoiriennes | tout le site | Aucune mention de la Côte d'Ivoire dans les textes publics. L'accent est mis sur le manioc et l'attiéké. |

### À faire de votre côté

1. **Photo réelle de manioc pour le hero** (prioritaire). Je n'ai pas pu télécharger de photo depuis mon environnement : l'accès aux banques d'images y est bloqué. Deux options :
   - prendre vous-même une photo de vraies racines de manioc (entières et coupées, chair blanche visible, sur bois ou pierre, lumière du jour latérale) ;
   - ou télécharger une photo libre de droits : sur [Unsplash, recherche « cassava »](https://unsplash.com/s/photos/cassava), choisissez une photo **gratuite** (pas « Unsplash+ ») de racines sans personne, au format paysage et dans la plus grande taille.

   Envoyez-la-moi, ou déposez-la vous-même (§ 4). Elle remplace alors automatiquement la 1re diapositive du hero et la racine de l'ouverture animée. **N'utilisez pas de manioc généré par IA.**
2. **Liens des réseaux sociaux** : adresses complètes Instagram, TikTok et Facebook, à mettre dans Netlify → *Environment variables* (`PUBLIC_INSTAGRAM_URL`, `PUBLIC_TIKTOK_URL`, `PUBLIC_FACEBOOK_URL`), puis *Deploys → Trigger deploy*. Vous pouvez aussi me les envoyer.
3. **Avis clients** : dans Netlify, ajouter la variable `SUPABASE_SERVICE_ROLE_KEY` (clé secrète Supabase, case « Contains secret values » cochée), puis redéployer. Sans elle, l'envoi d'un avis affiche « dépôt bientôt ouvert ».
4. **Netlify** : laisser `PUBLIC_WHATSAPP_NUMBER` **vide**. Le numéro français est déjà dans le code ; une ancienne valeur dans Netlify l'écraserait.
5. **Valider les textes** du hero (titre, trois repères) : ils restent marqués [À VALIDER] jusqu'à votre accord.
6. **Retouche premium des photos avec Arena** (facultatif) : utilisez les prompts du § 2. Renvoyez-moi les images obtenues ; je les intègre aux bonnes tailles.

---

## 2. Prompts pour Arena : retouche studio des vraies photos

> **Règle commune** : on part toujours d'une **vraie photo** WITISUSHI. L'IA retouche la lumière, le cadre et le fond. Elle **n'invente ni ne modifie** la nourriture : même nombre de pièces, mêmes garnitures, mêmes sauces.

### 2.1 Retouche studio (une photo de plat)

```
Retouche professionnelle de cette photo culinaire réelle, style studio haut de gamme.
Conserve EXACTEMENT le contenu de l'assiette : même nombre de pièces de sushi, mêmes garnitures,
mêmes sauces, même disposition. N'ajoute, ne retire et ne déforme aucun aliment.

À faire :
- lumière de studio douce et latérale (fenêtre à gauche), ombres longues et chaudes ;
- balance des blancs neutre à légèrement chaude ; supprime toute dominante bleue ou verte ;
- fond nettoyé : ardoise noire mate ou bois sombre uni, sans reflets parasites ni objets ;
- netteté sur la tranche des makis (texture de l'attiéké visible), profondeur de champ légère ;
- couleurs fidèles et appétissantes : saumon/truite orangé naturel, avocat vert tendre,
  sauces brillantes ; pas de saturation excessive ;
- recadrage serré sur la matière, au format 4:5 (portrait), sujet légèrement décentré.

Interdits : personnes, mains, visages, texte, logo, filigrane, couverts ajoutés,
aliments inventés, rendu « plastique » ou image entièrement régénérée.
Sortie : haute définition (au moins 2000 px de large), JPEG ou PNG.
```

### 2.2 Mise en perspective « communication premium »

Le site affiche déjà les créations en perspective, en code. Ce prompt sert aux visuels de réseaux sociaux, à l'image de partage ou à une affiche.

```
À partir de cette photo réelle d'une création WITISUSHI (fournie, à ne pas modifier),
crée un visuel de communication premium :
- la photo est présentée comme un tirage photo posé en perspective (inclinaison 10 à 15°),
  avec une ombre portée douce et réaliste, sur une table en bois sombre ou une pierre brute ;
- arrière-plan : la même photo, très floutée et assombrie, ou un fond brun chaud uni (#3A1F0F) ;
- palette de la marque uniquement : brun #3A1F0F, orange #F16903 (en petite touche),
  ivoire #F7E9D8, sable #D6B48A ;
- éclairage de studio chaud, rendu magazine gastronomique ;
- laisse un espace libre en bas à gauche pour ajouter plus tard le nom et le prix (n'écris aucun texte).

Le contenu de la photo (sushis, garnitures, sauces) doit rester strictement identique.
Pas de personnes, pas de mains, pas de logo, pas de texte.
Formats : 1080×1350 (Instagram), 1080×1920 (story), 1200×630 (partage).
```

### 2.3 Série cohérente (les 4 créations)

```
Voici 4 photos réelles de nos créations. Applique-leur exactement le même traitement studio
pour former une série cohérente : même lumière (latérale gauche, chaude), même fond
(ardoise noire mate), même cadrage 4:5, même hauteur de prise de vue (trois quarts),
même étalonnage. Ne modifie aucun aliment. Rends 4 images haute définition, nommées :
crunchy-truite-avocat, crunchy-thon-avocat, makis-thon-frit-avocat, makis-truite-frite-avocat.
```

---

## 3. Prompt : retouche d'une vraie photo de manioc

```
Retouche professionnelle de cette photo RÉELLE de racines de manioc (ne la régénère pas).
Conserve les racines telles qu'elles sont : forme, écorce brune, chair blanche des coupes.

À faire :
- lumière chaude et latérale, ombres douces, rendu « nature morte » de magazine ;
- écorce brune texturée bien lisible, chair des coupes d'un blanc ivoire propre (pas gris, pas jaune) ;
- fond sobre : bois sombre, pierre ou lin naturel ; retire les éléments parasites
  (étiquettes, sacs plastique, prix, mains) ;
- recadrage au format paysage 3:2, racines coupées au premier plan, sujet légèrement à droite
  (la partie gauche de l'image sera recouverte par le texte du site) ;
- couleurs harmonisées avec la palette brun #3A1F0F / sable #D6B48A / ivoire #F7E9D8.

Interdits : manioc généré ou inventé, personnes, visages, texte, logo, filigrane.
Sortie : au moins 2400 px de large.
```

---

## 4. Ajouter la photo de manioc au site

1. Placez la photo (JPEG, PNG ou WebP, au moins 1600 px de large) dans le dossier du projet.
2. Lancez :

   ```bash
   python3 scripts/etalonner-photo.py chemin/vers/manioc.jpg manioc-hero
   ```

   Le script applique l'étalonnage studio, supprime les métadonnées et crée
   `public/assets/photos/manioc-hero-480/800/1280/1600.webp`.
3. Rebâtissez le site (`npm run build`) puis publiez. Sans autre réglage, l'ouverture animée part de cette
   photo au lieu de la racine dessinée. (Le hero, lui, reste centré sur la photo des mains qui étalent l'attiéké.)

Le même script retouche toute autre vraie photo :
`python3 scripts/etalonner-photo.py photo.jpg nom-de-la-photo 0.6` (le dernier chiffre règle l'intensité, 1 par défaut).

---

## 5. Prompt : faire correspondre les prix aux produits

À utiliser si une IA doit produire un visuel, une carte ou un texte qui affiche les prix.

```
Voici la carte officielle WITISUSHI. Pour chaque produit que tu affiches, retrouve son nom
exact dans ce tableau et associe-lui uniquement le prix indiqué. N'invente aucun produit,
aucun prix, aucune promotion. Les prix sont en dirhams (DH). Chaque création compte 6 pièces.

| Produit                    | Pièces | Prix   |
|----------------------------|--------|--------|
| Crunchy Truite Avocat      | 6      | 120 DH |
| Crunchy Thon Avocat        | 6      | 160 DH |
| Makis Thon Frit Avocat     | 6      | 110 DH |
| Makis Truite Frite Avocat  | 6      | 95 DH  |

Si un nom ne correspond à aucune ligne, signale-le au lieu de deviner.
Ne mentionne pas de prix « à partir de » autre que 95 DH.
```

---

## 6. Prompt (facultatif) : vidéo « du manioc au sushi » pour les réseaux

L'ouverture du site est déjà animée en code. Ce prompt sert à décliner l'idée en vidéo courte (Reels, TikTok) à partir de **vos vraies photos ou vidéos**.

```
Monte une vidéo verticale 9:16 de 8 à 10 secondes, à partir des images réelles fournies :
1) racines de manioc (vraie photo), 2) semoule de manioc / attiéké (vraie photo),
3) attiéké étalé sur la nori (vraie photo), 4) une création WITISUSHI finie (vraie photo).
Transitions : la matière se désagrège en grains fins (effet poussière / particules) qui se
recomposent en l'image suivante. Fond brun #3A1F0F, une fine ligne orange #F16903 qui se trace
à la fin, sous le logo (fourni, à ne pas redessiner).
Textes en serif fine italique, un par étape : « Le manioc » · « devient semoule » ·
« puis attiéké » · « et se roule en sushi. »
Musique douce, percussions légères. Pas de personnes visibles, pas de visage,
aucun aliment généré : seules les images fournies sont utilisées.
```

---

## 7. Ce que l'IA ne doit jamais faire (rappel)

- Générer du manioc, des plats ou des sushis présentés comme réels.
- Montrer le chef, un visage ou une personne. Seule exception, demandée par le client : des mains **gantées** (aucune peau visible) pour la photo du hero, voir § 10.
- Inventer des prix, des promotions, des horaires, une livraison ou des avis.
- Redessiner, recolorer ou réécrire le logo WITISUSHI.
- Mentionner la Côte d'Ivoire : l'accent porte sur le manioc et l'attiéké.

---

## 8. Vidéo d'ouverture « du manioc au sushi » — dossier complet pour Arena

**Objectif.** Une vidéo de 7 à 8 secondes, sans texte ni logo : le site ajoute lui-même les légendes, le filet orange et le monogramme par-dessus. Elle remplacera l'animation en grains, qui reste en secours.

**Méthode recommandée : 3 clips « image de départ → image d'arrivée ».** Les images clés sont de vraies photos (ou l'image d'ambiance pour la semoule). L'IA ne fabrique que le **mouvement** entre deux images. C'est la méthode qui donne le rendu le plus réaliste et le plus fidèle à vos plats.

### 8.1 Images à fournir à Arena

| Clé | Fichier | Où le trouver |
|---|---|---|
| A — manioc | Votre vraie photo de manioc. En attendant : `craft-matiere` (racines + farine, image d'ambiance) | `public/assets/ambiance/craft-matiere-1280.webp` ou `https://witisushi.netlify.app/assets/ambiance/craft-matiere-1280.webp` |
| B — semoule | Image générée à l'étape 8.2 (ou votre vraie photo de semoule) | — |
| C — attiéké | `matiere-nori-attieke` (vraie photo) | `public/assets/photos/matiere-nori-attieke-800.webp` |
| D — sushi | `carte-crunchy-truite-avocat` (photo de la carte) | `public/assets/products/carte-crunchy-truite-avocat-1280.webp` |

Avant de lancer : recadrez les 4 images au **même format** (16:9 pour ordinateur, puis 9:16 pour mobile), sujet au centre, avec la même marge autour.

### 8.2 Prompt — image clé B (semoule de manioc), si vous n'avez pas de photo

```
Ultra-realistic professional food photography, editorial still life.
A small soft mound of freshly grated cassava semolina (fine, slightly moist, ivory-white grains,
irregular texture, a few loose grains scattered around), placed in the exact center of a dark
rustic wooden board. Same scene, same board, same light and same framing as the reference image
(provided): camera at 35° above the table, 50 mm lens, f/4, shallow depth of field.
Lighting: single soft window light from the left, warm (3800 K), long gentle shadows,
deep warm-brown background falling off to near black (#3A1F0F).
Color palette strictly limited to dark brown, ivory, sand beige; no green, no blue.
Texture of each grain visible, crisp focus on the top of the mound.
No people, no hands, no text, no logo, no props, no bowl, no cutlery.
Photorealistic, high detail, 8K, natural imperfections, no CGI look.
Aspect ratio 16:9 (then 9:16 version, same composition centered).
```

### 8.3 Style commun (à coller au début de chaque prompt vidéo)

```
STYLE (applies to the whole clip):
Premium gastronomy commercial, macro food cinematography, shot on a cinema camera with a 100 mm
macro lens. Locked-off camera on a tripod with a very slow push-in (2–3 % over the clip),
no shake, no cuts, no zoom jumps. Single soft key light from the left, warm 3800 K, subtle rim
light, deep warm-brown background that falls off to near black (#3A1F0F). Shallow depth of field.
Realistic physics: grains fall with gravity, bounce slightly, settle naturally; no liquid
morphing, no melting, no glowing, no magic sparkles.
Colors: dark brown, ivory, sand; the only saturated colors appear at the end (salmon orange,
avocado green). Natural film grain, high dynamic range, 24 fps, ultra-realistic, 4K.
The first frame must match the START image exactly and the last frame must match the END image
exactly (same framing, same light, same objects).
```

### 8.4 Clip 1 — le manioc devient semoule (A → B, 2,5 s)

```
[STYLE above]
START image: fresh cassava roots on a dark wooden board, one root cut open showing white flesh.
END image: a soft mound of ivory cassava semolina on the same board.
ACTION: the cut cassava root is finely grated by an invisible force: thin ivory shavings peel
off from the cut face and fall in a gentle cascade, breaking into fine grains in mid-air.
The brown peel crumbles and disappears out of frame to the right. The falling grains pile up
in the center and form the semolina mound of the END image. A light dust of fine particles
hangs in the light beam for a moment, then settles.
Camera: slow push-in, focus follows the falling grains, then rests on the mound.
Duration 2.5 seconds. No people, no hands, no tools visible, no text.
```

### 8.5 Clip 2 — la semoule devient attiéké (B → C, 2,5 s)

```
[STYLE above]
START image: a soft mound of ivory cassava semolina on a dark wooden board.
END image: a sheet of nori seaweed on a bamboo sushi mat, covered with an even layer of
attiéké (steamed cassava couscous, slightly yellowish ivory grains), with strips of salmon and
avocado laid in the middle.
ACTION: a soft wisp of warm steam rises from the semolina; the grains swell slightly and turn
from dry white to soft, slightly glossy ivory-yellow (steamed attiéké texture). The mound
gently spreads flat, as if smoothed by an invisible palm, while the wooden board transitions
into a bamboo mat and a dark green nori sheet slides under the grains. Salmon and avocado
strips are placed from above in one smooth motion and land exactly as in the END image.
Camera: transition from 35° view to an overhead top-down view during the clip, smooth and slow.
Duration 2.5 seconds. No hands visible, no people, no text.
```

### 8.6 Clip 3 — l'attiéké se roule en sushi (C → D, 3 s)

```
[STYLE above]
START image: nori sheet on a bamboo mat covered with attiéké, salmon and avocado (top view).
END image: the WITISUSHI "Crunchy Truite Avocat" plate: six crunchy rolled maki pieces with a
golden crumb coating, topped with salmon tartare, on a light stone plate (match END image
exactly: same number of pieces, same toppings, same plate, same framing).
ACTION: the bamboo mat lifts and rolls the nori tightly by itself (no hands), forming a firm
roll; the roll gets a light golden crunchy coating that appears as fine crumbs falling onto it;
an invisible clean cut slices it into six even pieces that rotate and settle in a row on the
plate, revealing the cross-section (attiéké, salmon, avocado); the toppings drop gently on each
piece. Final second: the camera stops, everything is still, appetizing, perfectly sharp,
hold the last frame for 0.5 second.
Camera: from top view, smoothly tilt to a 30° three-quarter view matching the END image.
Duration 3 seconds. No people, no hands, no knife visible, no text, no logo.
```

### 8.7 Prompt négatif (à mettre dans le champ « negative prompt » de chaque clip)

```
people, hands, fingers, face, chef, text, letters, watermark, logo, subtitles, frame borders,
cartoon, CGI, 3D render look, plastic food, melting food, liquid morphing, warped sushi,
extra pieces, missing pieces, changing number of maki, rice instead of attiéké, chopsticks,
blue tint, green tint, neon, oversaturated colors, lens flare, camera shake, fast cuts,
zoom jumps, low resolution, blur on the final frame, flickering, glitch.
```

### 8.8 Version en un seul prompt (si l'outil n'accepte pas le mode départ/arrivée)

```
[STYLE above]
Single continuous 8-second shot, no cuts. Reference images provided in this order:
1) cassava roots, 2) cassava semolina, 3) attiéké on nori, 4) final sushi plate.
0–2 s: fresh cassava roots on a dark wooden board, one cut open (white flesh); the cut root is
grated by an invisible force into a fine ivory cascade that piles into a soft mound.
2–4.5 s: warm steam rises; the semolina swells into soft glossy attiéké grains and spreads
evenly on a nori sheet over a bamboo mat (top view); salmon and avocado strips land in the
center.
4.5–7.5 s: the bamboo mat rolls the nori by itself into a tight roll, a golden crunchy coating
forms, the roll is cut into six even pieces that settle in a row on a light stone plate
with salmon tartare on top, exactly like reference image 4.
7.5–8 s: still final frame, perfectly sharp, hold.
No people, no hands, no text, no logo.
```

### 8.9 Export

- **Deux versions** : 1920×1080 (16:9, ordinateur) et 1080×1920 (9:16, mobile), même montage.
- MP4 (H.264), 24 ou 30 i/s, **sans son**, 6 à 8 s au total. Si l'outil le permet, débit modéré : **moins de 3 Mo par version**.
- Bords de l'image : fond brun très sombre, pour se fondre dans le fond du site (#3A1F0F).
- Nommez les fichiers `ouverture-16x9.mp4` et `ouverture-9x16.mp4`, puis envoyez-les-moi. Je les convertis en WebM et MP4 légers et je les intègre : chargement différé, « Passer » toujours disponible, l'animation en grains en secours.

### 8.10 Avant de m'envoyer la vidéo, vérifiez

- [ ] Le sushi final a **le même nombre de pièces et les mêmes garnitures** que la vraie photo.
- [ ] Aucune main, aucun visage, aucun texte, aucun logo.
- [ ] Pas de matière qui « fond » ou se déforme bizarrement.
- [ ] La dernière image est nette et reste immobile une demi-seconde.
- [ ] Les couleurs restent chaudes (brun, ivoire), sans dominante bleue ou verte.

Astuce : générez 3 ou 4 variantes de chaque clip et gardez la meilleure. Recommencez seulement le clip raté, pas toute la vidéo.

---

## 9. Photos de la carte : une pièce par création (génération guidée)

**Objectif.** Remplacer les 4 visuels actuels de la carte (générés, incohérents entre eux, avec du riz blanc à l'intérieur) par une **série homogène** : **une seule pièce** par création, en gros plan, la tranche tournée vers l'objectif pour que l'**attiéké** soit bien visible.

### 9.1 Images de référence à joindre à chaque génération

Joignez-les **toujours dans cet ordre** : les prompts y font référence par leur numéro.

| N° | Image | Pourquoi |
|---|---|---|
| Image 1 (obligatoire) | **Votre photo d'attiéké** | La référence principale : l'IA doit copier ce grain, cette taille, cette couleur et ce brillant. Idéalement un gros plan net, en lumière du jour, sans assiette colorée. |
| Image 2 (obligatoire) | `public/assets/photos/matiere-nori-attieke-800.webp` | L'attiéké étalé sur la nori : montre comment le grain se tient une fois pressé. |
| Image 3 (obligatoire) | `public/assets/photos/nori-attieke-avocat-1280.webp` | La coupe d'un vrai roll : anneau de nori, couche d'attiéké, cœur. |
| Image 4 et suivantes (facultatif) | Vos vraies photos des plats | Panure, friture, sauces : plus il y en a, plus le résultat est fidèle. |

Dans Higgsfield ou Arena, joignez ces images comme **références** (« image reference » / « style reference »), pas comme image à modifier.

### 9.2 Règles communes (déjà incluses dans chaque prompt)

- Une seule pièce, debout, la tranche face à l'objectif, angle trois quarts bas (environ 25°).
- Intérieur : **attiéké** (petits grains de semoule de manioc, ivoire légèrement crème, bien séparés). **Jamais de riz blanc.**
- Même décor pour les 4 : pierre mate brun très sombre, lumière latérale chaude venant de la gauche, fond brun chaud flou.
- Format 4:5 (portrait), pièce légèrement décentrée vers la gauche, beaucoup d'espace autour.
- Aucun texte, logo, main, personne, baguette ou décor « exotique ».

Les prompts sont en anglais : les générateurs d'images les suivent plus fidèlement. Ce qui est entre crochets `[ ]` est une option à garder ou à retirer selon la vraie recette.

### 9.3 Crunchy Truite Avocat

```
REFERENCES: image 1 is a real photo of attiéké, the main reference for the filling. Image 2 shows the same attiéké pressed on nori. Image 3 shows the cut face of a real roll (nori ring, attiéké layer, core). Any further images are real photos of our dishes, use them for crust, frying and sauces. Use the references for the food only, not for background or light.

Ultra-realistic editorial food photograph, single piece of sushi, macro close-up.

SUBJECT: one single thick "crunchy" uramaki piece, standing upright, cut face turned toward the camera.
The outside is coated in a crisp golden panko crust, irregular and crunchy, deep amber to golden brown, a few loose crumbs on the stone.
The cut face shows, from outside to inside: the golden crust, a ring of attiéké, a thin dark nori ring, and a core of raw trout (soft pink-orange, satin sheen, visible flesh lines) next to a fan of ripe avocado (bright tender green, buttery).
[Topping: a small neat quenelle of trout tartare on top, one tiny dill sprig.]

ATTIÉKÉ (most important): the filling is attiéké, a fermented cassava couscous, NOT sushi rice. Reproduce EXACTLY the attiéké of image 1: same grain size, same irregular shape, same color, same translucency and sheen, same way the grains stay separate. As a guide: small irregular granules of about 1–2 mm, pale ivory-cream with a faint warm yellow tint, couscous-like, clearly granular even when pressed into the roll. No elongated rice grains, no sticky white rice.

SET AND LIGHT: the piece sits on a matte very dark brown stone slab (#2A1609 to #3A1F0F), background a smooth warm dark brown out of focus. Soft directional window light from the left, warm color temperature, long soft shadow to the right, subtle rim light on the crust. Shallow depth of field, focus on the cut face, f/4, 100 mm macro lens, camera at a low three-quarter angle (about 25 degrees).

COMPOSITION: vertical 4:5, subject slightly left of center, generous negative space above and to the right, premium gastronomic magazine style, natural appetizing colors, no oversaturation.

NEGATIVE: no white rice, no rice grains, no several pieces, no plate pattern, no chopsticks, no hands, no people, no text, no logo, no watermark, no props, no tropical or ethnic decor, no plastic look, no CGI look, no blue or green color cast.
```

### 9.4 Crunchy Thon Avocat

```
REFERENCES: image 1 is a real photo of attiéké, the main reference for the filling. Image 2 shows the same attiéké pressed on nori. Image 3 shows the cut face of a real roll (nori ring, attiéké layer, core). Any further images are real photos of our dishes, use them for crust, frying and sauces. Use the references for the food only, not for background or light.

Ultra-realistic editorial food photograph, single piece of sushi, macro close-up.

SUBJECT: one single thick "crunchy" uramaki piece, standing upright, cut face turned toward the camera.
The outside is coated in a crisp golden panko crust, irregular and crunchy, deep amber to golden brown, a few loose crumbs on the stone.
The cut face shows, from outside to inside: the golden crust, a ring of attiéké, a thin dark nori ring, and a core of raw tuna (deep ruby red, dense, satin sheen) next to a fan of ripe avocado (bright tender green, buttery).
[Sauce: a fine glossy zigzag of teriyaki (dark brown) and a thin line of light mayonnaise across the top, applied neatly, a single small drop on the stone.]

ATTIÉKÉ (most important): the filling is attiéké, a fermented cassava couscous, NOT sushi rice. Reproduce EXACTLY the attiéké of image 1: same grain size, same irregular shape, same color, same translucency and sheen, same way the grains stay separate. As a guide: small irregular granules of about 1–2 mm, pale ivory-cream with a faint warm yellow tint, couscous-like, clearly granular even when pressed into the roll. No elongated rice grains, no sticky white rice.

SET AND LIGHT: the piece sits on a matte very dark brown stone slab (#2A1609 to #3A1F0F), background a smooth warm dark brown out of focus. Soft directional window light from the left, warm color temperature, long soft shadow to the right, subtle rim light on the crust and a soft highlight on the sauce. Shallow depth of field, focus on the cut face, f/4, 100 mm macro lens, camera at a low three-quarter angle (about 25 degrees).

COMPOSITION: vertical 4:5, subject slightly left of center, generous negative space above and to the right, premium gastronomic magazine style, natural appetizing colors, no oversaturation.

NEGATIVE: no white rice, no rice grains, no several pieces, no messy sauce, no plate pattern, no chopsticks, no hands, no people, no text, no logo, no watermark, no props, no tropical or ethnic decor, no plastic look, no CGI look, no blue or green color cast.
```

### 9.5 Makis Thon Frit Avocat

```
REFERENCES: image 1 is a real photo of attiéké, the main reference for the filling. Image 2 shows the same attiéké pressed on nori. Image 3 shows the cut face of a real roll (nori ring, attiéké layer, core). Any further images are real photos of our dishes, use them for crust, frying and sauces. Use the references for the food only, not for background or light.

Ultra-realistic editorial food photograph, single piece of sushi, macro close-up.

SUBJECT: one single fried maki piece, standing upright, cut face turned toward the camera.
The maki is rolled with the nori on the outside, then fried: the outer surface is a thin, light, lacy golden tempura batter through which the dark green nori is still visible, crisp and dry, not greasy.
The cut face shows, from outside to inside: the thin fried crust and nori, a thick ring of attiéké, and a core of tuna warmed by the frying (pink at the center, slightly opaque at the edges) next to a strip of ripe avocado (tender green, buttery).
[Sauce: one small neat comma of dark sauce and one dot of light mayonnaise on the stone beside the piece.]

ATTIÉKÉ (most important): the filling is attiéké, a fermented cassava couscous, NOT sushi rice. Reproduce EXACTLY the attiéké of image 1: same grain size, same irregular shape, same color, same translucency and sheen, same way the grains stay separate. As a guide: small irregular granules of about 1–2 mm, pale ivory-cream with a faint warm yellow tint, couscous-like, clearly granular even when pressed into the roll, slightly golden where it touches the fried crust. No elongated rice grains, no sticky white rice.

SET AND LIGHT: the piece sits on a matte very dark brown stone slab (#2A1609 to #3A1F0F), background a smooth warm dark brown out of focus. Soft directional window light from the left, warm color temperature, long soft shadow to the right, subtle rim light on the crust. Shallow depth of field, focus on the cut face, f/4, 100 mm macro lens, camera at a low three-quarter angle (about 25 degrees).

COMPOSITION: vertical 4:5, subject slightly left of center, generous negative space above and to the right, premium gastronomic magazine style, natural appetizing colors, no oversaturation.

NEGATIVE: no white rice, no rice grains, no panko crumbs, no several pieces, no plate pattern, no chopsticks, no hands, no people, no text, no logo, no watermark, no props, no tropical or ethnic decor, no oily look, no plastic look, no CGI look, no blue or green color cast.
```

### 9.6 Makis Truite Frite Avocat

```
REFERENCES: image 1 is a real photo of attiéké, the main reference for the filling. Image 2 shows the same attiéké pressed on nori. Image 3 shows the cut face of a real roll (nori ring, attiéké layer, core). Any further images are real photos of our dishes, use them for crust, frying and sauces. Use the references for the food only, not for background or light.

Ultra-realistic editorial food photograph, single piece of sushi, macro close-up.

SUBJECT: one single fried maki piece, standing upright, cut face turned toward the camera.
The maki is rolled with the nori on the outside, then fried: the outer surface is a thin, light, lacy golden tempura batter through which the dark green nori is still visible, crisp and dry, not greasy.
The cut face shows, from outside to inside: the thin fried crust and nori, a thick ring of attiéké, and a core of trout warmed by the frying (soft coral-orange at the center, paler and slightly flaky at the edges) next to a strip of ripe avocado (tender green, buttery).
[Garnish: a tiny wedge of lemon zest or a single dot of light mayonnaise on the stone beside the piece.]

ATTIÉKÉ (most important): the filling is attiéké, a fermented cassava couscous, NOT sushi rice. Reproduce EXACTLY the attiéké of image 1: same grain size, same irregular shape, same color, same translucency and sheen, same way the grains stay separate. As a guide: small irregular granules of about 1–2 mm, pale ivory-cream with a faint warm yellow tint, couscous-like, clearly granular even when pressed into the roll, slightly golden where it touches the fried crust. No elongated rice grains, no sticky white rice.

SET AND LIGHT: the piece sits on a matte very dark brown stone slab (#2A1609 to #3A1F0F), background a smooth warm dark brown out of focus. Soft directional window light from the left, warm color temperature, long soft shadow to the right, subtle rim light on the crust. Shallow depth of field, focus on the cut face, f/4, 100 mm macro lens, camera at a low three-quarter angle (about 25 degrees).

COMPOSITION: vertical 4:5, subject slightly left of center, generous negative space above and to the right, premium gastronomic magazine style, natural appetizing colors, no oversaturation.

NEGATIVE: no white rice, no rice grains, no panko crumbs, no several pieces, no plate pattern, no chopsticks, no hands, no people, no text, no logo, no watermark, no props, no tropical or ethnic decor, no oily look, no plastic look, no CGI look, no blue or green color cast.
```

### 9.7 Pour une série vraiment cohérente

1. Générez d'abord **Crunchy Truite Avocat**, 4 variantes, et gardez la meilleure.
2. Pour les 3 autres, joignez **cette image retenue** en dernière position, après les images 1 à 3 (et vos photos de plats), avec la phrase : `Match exactly the set, light, angle, framing and color grading of the attached reference image; only the sushi piece changes.`
3. Vérifiez chaque image avant de me l'envoyer :
   - [ ] une seule pièce ;
   - [ ] l'intérieur est bien en grains d'attiéké, pas en riz ;
   - [ ] le poisson et la garniture correspondent au nom du plat (truite rosée, thon rouge, avocat vert) ;
   - [ ] les crunchy sont panés, les makis frits ont la nori visible sous une friture fine ;
   - [ ] même fond, même lumière et même angle pour les 4 ;
   - [ ] aucun texte, aucune main, aucun objet en trop.
4. Envoyez-moi les 4 images au moins en 1600 px de large. Je les intègre au site aux bonnes tailles (480, 800, 1280), avec l'étalonnage commun et des textes alternatifs à jour.

---

## 10. Photo du hero : mains gantées sur l'attiéké (16:9)

Décision du client (décembre 2026) : on **reprend la photo actuelle du hero** (mains qui étalent l'attiéké sur la nori) et on la régénère, plus cinématographique, au format **16:9 horizontal**, avec des **gants noirs opaques**. Aucune peau visible (pas de gant vinyle transparent), poignets couverts par des manches sombres. Jamais de visage.

**Image à joindre**
- **image 1** : la photo actuelle du hero, **telle quelle**. On garde la même scène (la nori, l'attiéké, la natte en bambou, le geste des deux mains vu de dessus) ; seules les mains changent : elles portent des gants.

**Prompt (anglais, à copier tel quel)**

```
REFERENCE: image 1 = the exact scene to reproduce: two hands spreading attiéké (fermented cassava semolina) with the fingertips over a sheet of nori laid on a bamboo sushi mat, seen from above. Keep the same scene, the same gesture, the same nori, the same attiéké and the same bamboo mat.

CHANGE: the two hands now wear matte BLACK opaque nitrile food-safe gloves that cover them completely. The wrists are covered by the dark brown sleeves of a chef jacket. No skin is visible anywhere. No face, no body, no jewellery, no watch, no tattoo.

ATTIÉKÉ: keep the attiéké of image 1: small irregular ivory-white grains, slightly clumped, matte, never smooth like rice, never yellow like couscous, never toasted or golden. A few grains stick to the gloved fingertips.

LOOK: more cinematic and premium than image 1: warm soft key light from the upper left, gentle natural shadows, slightly darker and richer surroundings (dark walnut wood around the mat), shallow depth of field, food-magazine photography, natural colours, ultra sharp on the grains and the fingertips.

COMPOSITION: horizontal 16:9, at least 3000 px wide. The nori and the hands occupy the RIGHT two thirds of the frame; the LEFT third stays calm and darker (wood, softly out of focus) so that the website title can sit on it.

NEGATIVE: no bare skin, no transparent or vinyl gloves, no white or blue gloves, no face, no person, no text, no logo, no watermark, no rice, no extra or missing fingers, no deformed hands, no shiny plastic look, no oversaturation, no toasted attiéké.
```

**Checklist avant de l'envoyer**
- [ ] Gants noirs opaques sur les deux mains, aucune peau visible, même au poignet.
- [ ] Cinq doigts par main, gants sans déformation.
- [ ] L'attiéké reste blanc ivoire, en grains : ni riz, ni couscous, ni grillé.
- [ ] Format 16:9, au moins 3000 px de large, zone calme et sombre à gauche.

**Intégration** : `python3 scripts/harmoniser-photos.py <photo> hero 480 800 1280 1600 --force 0.6 --q 66`, mettre `ratio: [16, 9]` dans `PHOTOS.hero` de `src/lib/image.ts`, puis `photoAlt` dans `src/content/fr.json`.

---

## 11. Images d'ambiance : savoir-faire et riz (7 images)

Demande de la réunion de décembre 2026 : quelques images qui plongent le visiteur dans l'univers WITISUSHI (matière, geste, précision), avec une courte légende chacune. Elles servent d'**ambiance** : aucune n'est présentée comme une création de la carte.

**Règles communes (déjà incluses dans chaque prompt)**
- Même lumière que la photo du hero : lumière naturelle chaude et rasante venant de la gauche, ombres douces, fond sombre (noyer, ardoise, lin brun), faible profondeur de champ.
- Palette de la marque : bruns profonds, ivoire, une seule touche orange discrète (agrume, piment, bord de céramique) au maximum.
- Mains : **toujours gantées de noir opaque**, manches brunes. Jamais de peau, jamais de visage, jamais de silhouette.
- **L'attiéké est blanc ivoire, en grains**, jamais grillé, jamais jaune. Le poisson des pièces frites est **cuit / pané**, pas cru.
- Aucun cliché : pas de cerisier, pas de kanji, pas de masque, pas de pagne, pas de décor « exotique ». Pas de texte, pas de logo.
- Qualité : photographie culinaire de magazine, rendu argentique naturel (grain très fin), netteté extrême sur la matière, au moins 3000 px sur le grand côté.

**Prompt négatif commun** (champ « negative prompt », ou à ajouter à la fin de chaque prompt)

```
no face, no person, no bare skin, no transparent or white or blue gloves, no text, no logo, no watermark, no cherry blossom, no kanji, no tribal pattern, no plastic look, no oversaturation, no HDR, no CGI render look, no extra fingers, no deformed hands, no toasted or yellow attiéké, no messy background, no stock-photo smile
```

### 11.1 Le manioc, la matière première — format 4:5 vertical
Légende proposée : « Le manioc, avant tout. » [À VALIDER]

```
Cinematic still-life food photograph. Three fresh cassava roots on a dark walnut table: rough brown bark, one root cut open in the middle, showing its dense ivory-white flesh with a clean, slightly moist cut surface; a few thin peeled curls of bark beside it. Low warm side light from the left, deep soft shadows, the cut face glowing. Shallow depth of field, ultra sharp on the cut flesh, natural colours, fine film grain, premium food-magazine look, quiet and elegant. Vertical 4:5, generous dark negative space at the top. No person, no hands, no text.
```

### 11.2 L'attiéké, en gros plan — format 1:1
Légende proposée : « L'attiéké, grain à grain. » [À VALIDER]

```
Extreme macro food photograph of freshly steamed attiéké (fermented cassava semolina) in a hand-thrown matte dark-brown ceramic bowl: small irregular ivory-white grains, slightly clumped, matte, fluffy, a delicate wisp of steam rising and catching the light. Dark linen and walnut wood around. Warm low side light from the left, rich soft shadows, very shallow depth of field, tack sharp on the grains in the foreground. Natural colours, fine film grain, minimal and luxurious. Square 1:1. The attiéké is pure ivory white, never yellow, never toasted, never rice, never couscous. No person, no text.
```

### 11.3 Le geste : rouler — format 3:2 horizontal
Légende proposée : « Roulé à la main, serré, régulier. » [À VALIDER]

```
Cinematic overhead-angled food photograph, 45 degrees. Two hands in matte black opaque nitrile gloves, wrists covered by dark brown chef sleeves, firmly rolling a bamboo sushi mat into a tight maki roll on a dark walnut board. At the open end of the roll we see ivory-white attiéké grains around nori. Motion is still but intentional, focus on the gloved fingertips pressing the bamboo. Warm low side light from the left, soft shadows, shallow depth of field, natural colours, fine film grain, premium food-magazine photography. Horizontal 3:2, calm empty dark space on the left third. No face, no skin, no text.
```

### 11.4 La précision : la coupe — format 3:2 horizontal
Légende proposée : « Une lame, une coupe nette. » [À VALIDER]

```
Cinematic close-up food photograph. A long Japanese sushi knife (yanagiba, satin steel blade, dark wooden handle) has just sliced a crunchy maki roll on a dark slate board: the clean cross-sections show an ivory-white attiéké ring, black nori, a golden panko-fried piece of fish and a bright green slice of avocado, with a light golden crunchy crumb coating outside. One black-gloved hand holds the knife, the rest of the body out of frame. A thin line of light runs along the blade edge. Warm low side light from the left, deep soft shadows, shallow depth of field, ultra sharp on the cut faces, natural colours, fine film grain. Horizontal 3:2. No face, no skin, no text.
```

### 11.5 Le soin : le dressage — format 4:5 vertical
Légende proposée : « Chaque pièce est posée, pas servie. » [À VALIDER]

```
Cinematic macro food photograph. A black-gloved hand uses long fine steel plating tweezers to place a tiny sprig of fresh dill on top of a single crunchy sushi piece (ivory-white attiéké ring, nori, golden panko crust) standing on a matte dark ceramic plate. A small dot of white sauce beside it. Background: deep warm brown, softly out of focus. Warm side light from the left, gentle rim light on the crust, very shallow depth of field, tack sharp on the tweezer tips and the piece, natural colours, fine film grain, luxurious and calm. Vertical 4:5. No face, no skin, no text.
```

### 11.6 Le riz, pour le sushi classique — format 3:2 horizontal
Légende proposée : « Le riz, préparé avec le même soin. » [À VALIDER]

```
Cinematic food photograph. Freshly cooked Japanese short-grain sushi rice in a round light hinoki wooden tub (hangiri), glossy separate white grains, a wooden rice paddle resting on the rim, soft steam rising. Dark walnut table, a folded dark linen cloth, a small dark ceramic bowl of rice vinegar. Warm low side light from the left, rich soft shadows, shallow depth of field, ultra sharp on the grains in the foreground, natural colours, fine film grain, premium food-magazine look. Horizontal 3:2, calm dark space on the right. No person, no text.
```

### 11.7 Le riz, le geste — format 4:5 vertical
Légende proposée : « Le classique, à notre façon. » [À VALIDER]

```
Cinematic close-up food photograph. Two hands in matte black opaque nitrile gloves, wrists covered by dark brown chef sleeves, gently spreading glossy white sushi rice over a sheet of nori on a bamboo mat, seen at a 60-degree angle. A few rice grains stick to the gloved fingertips. Dark walnut wood around. Warm low side light from the left, soft shadows, shallow depth of field, tack sharp on the rice and fingertips, natural colours, fine film grain, premium and calm. Vertical 4:5. No face, no skin, no text.
```

### 11.8 Pour une série cohérente
- Générez les 7 images **dans la même session** et, si l'outil le permet, joignez la **photo actuelle du hero** comme référence de style (« match the lighting, colour grading and mood of the reference image, not its content »).
- Faites 3 à 4 variantes par prompt et gardez la plus naturelle : pas de reflets plastiques, grains bien distincts, gants sans déformation.
- Vérifiez chaque image : cinq doigts par gant, aucune peau visible, attiéké blanc, poisson pané (11.4, 11.5), pas de texte parasite.

**Intégration** : envoyez-moi les images (le numéro du prompt dans le nom, par ex. `11-3-rouler.png`). Je les étalonne comme le reste (`scripts/harmoniser-photos.py`, teinte seule), je les place dans le savoir-faire (11.1 à 11.5) et dans le bloc « Le riz » (11.6 et 11.7), avec leur légende.
