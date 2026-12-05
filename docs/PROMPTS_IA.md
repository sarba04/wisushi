# Prompts IA et répartition des tâches

Ce document accompagne la refonte « manioc » du site : hero en diapositives, ouverture animée
(manioc → semoule → attiéké → sushi), accroche quoi / comment / pourquoi, photos étalonnées.
Les prompts ci-dessous sont prêts à copier dans l'outil d'IA (Arena ou autre).

---

## 1. Qui fait quoi

### Déjà fait sur le site

| Élément | Où | Détail |
|---|---|---|
| Accroche du hero | `src/content/fr.json` → `hero` | Titre « Le sushi, roulé *au manioc*. » + trois repères : **Quoi** (des sushis au manioc, commandés en un message), **Comment** (l'attiéké remplace le riz, étalé puis roulé à la main), **Pourquoi nous** (une recette originale, signée par un chef diplômé). Marqués [À VALIDER]. |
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
3. Rebâtissez le site (`npm run build`) puis publiez. Sans autre réglage :
   - la 1re diapositive du hero devient « Le manioc — La matière de chaque pièce » ;
   - l'ouverture animée part de cette photo au lieu de la racine dessinée.
4. Vérifiez la description de l'image (`hero.maniocAlt` dans `src/content/fr.json`), puis retirez [À VALIDER].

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
- Montrer le chef, un visage ou une personne.
- Inventer des prix, des promotions, des horaires, une livraison ou des avis.
- Redessiner, recolorer ou réécrire le logo WITISUSHI.
- Mentionner la Côte d'Ivoire : l'accent porte sur le manioc et l'attiéké.
