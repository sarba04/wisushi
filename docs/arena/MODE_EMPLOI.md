# Mode d'emploi Arena — vidéo d'ouverture « du manioc au sushi »

Tout est dans ce dossier : les images déjà recadrées et les textes à copier, dans l'ordre.
Faites d'abord la version **verticale 9x16** (mobile, la plus vue), puis la version **16x9** avec les mêmes étapes.

## Les images du dossier

| Fichier | Rôle |
|---|---|
| `1-depart-manioc-9x16.jpg` / `-16x9.jpg` | Image de départ (manioc). Provisoire : remplacez-la par votre vraie photo dès que vous l'avez. |
| `2-semoule-…` | **À créer à l'étape 1** (il n'existe pas encore) |
| `3-attieke-9x16.jpg` / `-16x9.jpg` | Vraie photo : l'attiéké sur la nori |
| `4-sushi-final-9x16.jpg` / `-16x9.jpg` | Photo de la carte : Crunchy Truite Avocat |

---

## Étape 1 — Créer l'image « semoule » (outil image d'Arena)

1. Ouvrez un modèle **image** dans Arena.
2. Joignez `1-depart-manioc-9x16.jpg` comme **image de référence**.
3. Collez ce texte :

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
4. Gardez la meilleure image et enregistrez-la sous le nom `2-semoule-9x16.jpg`.

---

## Étape 2 — Clip 1 : manioc → semoule (outil vidéo d'Arena)

1. Ouvrez un modèle **vidéo** qui accepte « first frame / last frame » (image de départ et image de fin).
2. **Image de départ** : `1-depart-manioc-9x16.jpg` · **image de fin** : `2-semoule-9x16.jpg`.
3. Durée : 3 s (ou la plus proche). Format : 9:16.
4. **Prompt** (copiez les deux blocs, l'un après l'autre) :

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
5. **Negative prompt** (s'il y a un champ pour ça) :

```
people, hands, fingers, face, chef, text, letters, watermark, logo, subtitles, frame borders,
cartoon, CGI, 3D render look, plastic food, melting food, liquid morphing, warped sushi,
extra pieces, missing pieces, changing number of maki, rice instead of attiéké, chopsticks,
blue tint, green tint, neon, oversaturated colors, lens flare, camera shake, fast cuts,
zoom jumps, low resolution, blur on the final frame, flickering, glitch.
```
6. Générez 3 ou 4 variantes et gardez la meilleure : `clip1.mp4`.

---

## Étape 3 — Clip 2 : semoule → attiéké

Image de départ : `2-semoule-9x16.jpg` · image de fin : `3-attieke-9x16.jpg` · 3 s · même negative prompt.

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
Gardez la meilleure variante : `clip2.mp4`.

---

## Étape 4 — Clip 3 : attiéké → sushi

Image de départ : `3-attieke-9x16.jpg` · image de fin : `4-sushi-final-9x16.jpg` · 3 s · même negative prompt.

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
Gardez la meilleure variante : `clip3.mp4`.

---

## Étape 5 — Envoyez-moi les 3 clips

Envoyez `clip1.mp4`, `clip2.mp4` et `clip3.mp4` tels quels, **sans montage**. Je les enchaîne, je les allège et je les intègre au site (« Passer » toujours disponible, l'animation en grains en secours).

Recommencez ensuite les étapes 1 à 4 avec les fichiers `-16x9` pour la version ordinateur.

## Avant d'envoyer, vérifiez chaque clip

- Pas de main, pas de visage, pas de texte, pas de logo.
- Rien ne fond ni ne se déforme bizarrement.
- Clip 3 : le sushi final ressemble exactement à la photo (même nombre de pièces, mêmes garnitures).
- Si un seul clip est raté, ne refaites que celui-là.

## Si l'outil n'accepte qu'une seule image

Donnez uniquement l'image de **départ** du clip et ajoutez à la fin du prompt :
`End the clip on: ` suivi de la description de l'image de fin (la ligne « END image » du prompt).

---

## Option rapide : tout le clip en un seul prompt

Joignez les 3 images dans cet ordre : `1-depart-manioc`, `3-attieke`, `4-sushi-final` (même format : 9x16 ou 16x9). Puis collez :

```
Ultra-realistic premium food commercial, one single continuous 8-second shot, no cuts.
Reference images attached in order: (1) fresh cassava roots, (2) attiéké (steamed cassava couscous) spread on a nori sheet with salmon and avocado on a bamboo mat, (3) the final sushi plate. The video must START exactly on image 1 and END exactly on image 3 (same framing, same plate, same number of pieces, same toppings).

0–2 s — CASSAVA: fresh cassava roots on a dark rustic wooden board, one root cut open showing its white flesh. An invisible force finely grates the cut root: thin ivory shavings peel off and fall in a gentle cascade, breaking into fine grains in mid-air; the brown peel crumbles away out of frame. The grains pile up into a soft ivory mound of cassava semolina. Fine dust floats in the light beam, then settles.
2–4.5 s — ATTIÉKÉ: a soft wisp of warm steam rises; the semolina grains swell into soft, slightly glossy ivory-yellow attiéké grains. The mound spreads evenly over a dark green nori sheet that slides in on a bamboo mat (camera moves smoothly to a top-down view). Strips of salmon and avocado land in the center, exactly as in image 2.
4.5–7.5 s — SUSHI: the bamboo mat rolls the nori by itself into a tight roll; a golden crunchy crumb coating forms on it; an invisible clean cut slices it into even pieces that settle in a row on a light stone plate, revealing the cross-section (attiéké, salmon, avocado), with salmon tartare on top. The camera tilts smoothly to the three-quarter view of image 3.
7.5–8 s — Perfectly still final frame, sharp and appetizing, held for half a second.

Style: macro food cinematography, 100 mm macro lens, locked-off camera on a tripod with a very slow push-in, shallow depth of field. Single soft warm key light from the left (3800 K), subtle rim light, deep warm-brown background falling off to near black (#3A1F0F). Realistic physics (grains fall with gravity, bounce and settle). Palette: dark brown, ivory, sand; only the final sushi brings salmon orange and avocado green. Natural film grain, high dynamic range, 24 fps, 4K, no sound.

Avoid: people, hands, fingers, faces, text, letters, logo, watermark, subtitles, cartoon or CGI look, plastic food, melting or liquid morphing, warped or extra or missing sushi pieces, rice instead of attiéké, chopsticks, knife visible, blue or green color cast, neon, oversaturation, lens flare, camera shake, fast cuts, zoom jumps, flicker, blurry final frame.
```

Format : 9:16 (1080×1920) pour mobile, puis refaire en 16:9 (1920×1080) pour ordinateur. Durée : 8 s. Générez 3 ou 4 variantes et envoyez-moi la meilleure.

---

## Test : prompt texte seul (sans image, Arena choisit tout)

```
Create an ultra-realistic, cinematic 8-second food film for the opening of a premium sushi brand website. One single continuous shot, no cuts, no text, no people.

STORY — from cassava to sushi:
0–2 s — THE CASSAVA. Extreme macro close-up on fresh, whole cassava roots resting on a dark, rustic, slightly oiled wooden board. Thick rough brown bark with natural cracks and earth texture. One root is cleanly cut open in the foreground, revealing dense, bright ivory-white flesh with a thin pinkish ring under the bark and tiny droplets of moisture on the cut face. Slowly, an invisible force grates the cut face: thin ivory shavings curl off and fall in a soft cascade, breaking into fine grains in mid-air. The brown bark crumbles away and disappears out of frame. The falling grains pile up into a small soft mound of cassava semolina in the center of the board. A light dust of fine particles floats in the light beam, then settles.
2–4.5 s — THE ATTIÉKÉ. A delicate wisp of warm steam rises from the mound. The dry white grains swell slightly and turn into attiéké: steamed cassava couscous, small round grains, soft, slightly glossy, pale ivory-yellow, each grain distinct. The camera glides smoothly up to a top-down view while the mound spreads into an even, rectangular layer over a sheet of dark green, slightly shiny nori seaweed, lying on a natural bamboo sushi mat. Long strips of fresh salmon (bright orange with fine white fat lines) and slices of ripe avocado (vivid green fading to yellow) are laid down the middle in one smooth, satisfying motion.
4.5–7.5 s — THE SUSHI. The bamboo mat lifts and rolls the nori by itself into a tight, perfect roll. A light golden panko crumb coating forms on the outside, fine crumbs falling and sticking. An invisible, perfectly clean cut slices the roll into six even pieces, which rotate gently and settle in a slightly curved row on a matte light-grey stone plate, each one revealing its cross-section: ivory attiéké, orange salmon, green avocado, dark nori ring, golden crunchy edge. A small spoon of salmon tartare with a tiny sprig of dill lands on top of each piece. A few golden crumbs and a thin drizzle of glossy dark sauce on the plate. The camera tilts smoothly from top view to an elegant three-quarter view (about 30°).
7.5–8 s — Everything becomes perfectly still: the final hero shot, sharp, appetizing, held for half a second.

CAMERA & LENS: high-end food commercial shot on a cinema camera, 100 mm macro lens, tripod-locked with a very slow, steady push-in; shallow depth of field (f/2.8–f/4), focus always on the material being transformed; smooth motion only, no shake, no zoom jumps.

LIGHT: single large soft window light from the left, warm (3800 K), gentle rim light behind the food, long soft shadows, deep warm chocolate-brown background (#3A1F0F) falling off to near black. Moody, intimate, premium.

COLOR GRADE: warm and natural; dominant tones dark brown, ivory, sand beige; the only saturated colors are the salmon orange and the avocado green at the end. Rich textures, high dynamic range, subtle natural film grain.

PHYSICS & REALISM: real food behavior — grains fall with gravity, bounce slightly and settle; steam is soft and natural; no melting, no liquid morphing, no glowing particles, no magic effects. Food must look real, fresh and edible, never plastic or CGI.

FORMAT: 8 seconds, 24 fps, 4K, vertical 9:16 (1080×1920), no sound. Leave some calm dark space at the top and bottom of the frame.

AVOID: people, hands, fingers, faces, chef, text, letters, logo, watermark, subtitles, cartoon, 3D render look, plastic food, melting or warping food, rice instead of attiéké, chopsticks, visible knife, extra or missing sushi pieces, blue or green color cast, neon, oversaturation, lens flare, camera shake, fast cuts, flicker, blurry final frame.
```

Puis la même chose en 16:9 (1920×1080) : remplacez la ligne FORMAT par « horizontal 16:9 (1920×1080) ».
