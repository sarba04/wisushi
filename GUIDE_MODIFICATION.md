# Guide de modification — WITISUSHI

Ce guide est écrit pour quelqu'un qui ne code pas. Toutes les modifications se font **directement sur GitHub**, dans le navigateur :

1. Ouvrez le fichier indiqué sur github.com, puis cliquez sur l'icône **crayon** (« Edit this file »).
2. Faites la modification.
3. Cliquez sur **Commit changes**, écrivez une phrase qui décrit le changement, puis validez.
4. Netlify remet le site en ligne automatiquement en 1 à 2 minutes.

> ⚠️ Dans les fichiers `.json`, gardez les guillemets `"` et les virgules exactement comme ils sont. Si le site ne se met pas à jour, c'est souvent une virgule oubliée. Netlify affiche alors « Deploy failed » : annulez votre dernier changement depuis GitHub.

---

## Le plus simple : le back office

Ouvrez **https://<votre-site>/admin** et connectez-vous avec votre e-mail et votre mot de passe.

- **Avis** : les nouveaux avis arrivent dans « En attente ». Touchez **Publier** pour les afficher sur le site, **Retirer du site** pour les masquer, ou **Supprimer**.
- **Épuisé / en vedette** : dans la fiche d'une création, « Disponibilité » se règle sur **En stock** ou **Épuisé**. Une création épuisée reste sur la carte avec la mention « Épuisé pour le moment », sans boutons de commande, et sort du panier. « **Mettre en vedette** » la place en premier sur la carte et dans le hero, avec la mention « En vedette ». Pour la retirer complètement du site, décochez « Visible sur le site ». Enregistrez, puis **Publier sur le site**.
- **Navigation** : sur téléphone et tablette, les rubriques (Avis, La carte, Demander un avis, Mon compte) sont dans un menu déroulant en haut de l'écran ; sur ordinateur, ce sont des onglets.
- **Carte** : le menu se présente en liste déroulante (une ligne par création avec son nom, ses pièces et son prix) ; touchez une création pour l'ouvrir. Modifiez un nom, un prix, le nombre de pièces ou la **composition** (ce que contient la création : poisson, préparation, sauces ; 240 caractères maximum), puis **Enregistrer**. Sur le site, le menu affiche le nom, les pièces, le prix et la composition. Les photos ne sont plus rattachées aux créations : elles se gèrent à part, dans le bloc **Galerie de photos** en haut de l'onglet. **Ajouter des photos** (vous pouvez en choisir plusieurs d'un coup) ; la croix sur une vignette la retire. Elles s'affichent en haut de la carte, sans nom, dans l'ordre d'ajout. Vous pouvez aussi ajouter, masquer, réordonner ou supprimer une création. Quand vous avez fini, touchez **Publier sur le site** : vos changements sont en ligne 1 à 2 minutes plus tard.
- **Partager** : copiez le lien d'avis et le message WhatsApp à envoyer après une commande.
- **Mon compte** : pour changer de mot de passe, saisissez le mot de passe actuel, puis deux fois le nouveau (8 caractères minimum), et touchez **Changer le mot de passe**.
- Mot de passe oublié : lien « Mot de passe oublié ? » sur l'écran de connexion.

Les méthodes ci-dessous (fichiers du dépôt) restent valables si le back office n'est pas configuré.

## Changer un prix

Fichier : `src/data/products.json`

Repérez le produit, puis changez le nombre après `"price"`, **sans guillemets** :

```json
"name": "Crunchy Thon Avocat",
"pieces": 6,
"price": 160,
```

Le prix se met à jour sur la carte. Le message WhatsApp, lui, ne mentionne pas le prix.

## Ajouter un produit

Fichier : `src/data/products.json`

Copiez un bloc complet `{ ... }`, collez-le après le dernier, en séparant les deux blocs par une virgule, puis adaptez-le :

```json
{
  "id": "nom-du-produit-sans-espace",
  "name": "Nom affiché",
  "pieces": 8,
  "price": 130,
  "currency": "DH",
  "description": "",
  "image": "",
  "imageAlt": "",
  "focalPoint": "50% 50%",
  "badge": "",
  "available": true,
  "order": 5
}
```

- `id` : en minuscules, avec des tirets, unique.
- `order` : la position dans la carte (1 = en premier).
- `description` : laissée vide, elle n'est pas affichée.
- `badge` : un court mot, par exemple « Nouveau ». Laissé vide, il n'est pas affiché.
- `available` : mettez `false` pour masquer le produit sans le supprimer.

Le bouton WhatsApp du produit est créé automatiquement : « Bonjour WITISUSHI, je souhaite commander 8 pièces de Nom affiché. » Le produit peut aussi être ajouté à **« Ma commande »** depuis sa carte, avec son prix.

## Remplacer ou ajouter une photo de produit

1. Préparez la photo au format **WebP**, en portrait 4:5, en trois tailles : 480, 800 et 1280 px de large. La version 800 doit faire moins de 160 Ko. Le site gratuit squoosh.app fait cela très bien.
2. Nommez les fichiers `mon-produit-480.webp`, `mon-produit-800.webp` et `mon-produit-1280.webp`.
3. Sur GitHub, ouvrez le dossier `public/assets/products/`, puis **Add file → Upload files**.
4. Dans `src/data/products.json`, renseignez le produit :
   - `"image": "mon-produit"`, sans la taille ni l'extension ;
   - `"imageAlt": "Description de ce qu'on voit sur la photo"` ;
   - `"focalPoint": "50% 40%"`, la zone à garder au centre (horizontal puis vertical).

Tant que `image` est vide, la carte affiche le placeholder brandé « Photo à venir ».

> Rappel de la charte : aucune photo de personne, aucun visage, aucune image générée présentée comme un vrai produit.

## Remplacer une image d'ambiance (Concept, Savoir-faire, Suivez-nous)

Les images d'ingrédients, de gestes et de table sont dans `public/assets/ambiance/`, chacune en trois tailles : `nom-480.webp`, `nom-800.webp`, `nom-1280.webp`.

1. Préparez la nouvelle image en WebP aux trois largeurs (480, 800 et 1280 px), sans visage.
2. Donnez-lui exactement le même nom que l'image à remplacer (par exemple `craft-geste-800.webp`).
3. Si le sujet change, mettez à jour sa description (`alt`) dans `src/content/fr.json` : `concept.pillars`, `craft.visuals`, `craft.gestures` ou `social.tiles`.
4. Ces images ne montrent jamais un plat : les photos des créations se gèrent dans `/admin` → Carte.

## Remplacer un logo ou une icône

Les logos officiels sont en place. Pour livrer une nouvelle version, déposez le fichier dans `public/assets/brand/` ou `public/assets/icons/` **sous exactement le même nom** que l'ancien. Rien d'autre à changer.

## Modifier un texte

Fichier : `src/content/fr.json`. Tous les textes du site y sont rangés par section (`hero`, `concept`, `signatures`…).

- Un texte qui commence par `[À VALIDER] ` est provisoire. **Pour le valider, supprimez simplement ce préfixe.**
- `*mot*` affiche « mot » en italique.
- `\n` force un retour à la ligne, dans les grands titres uniquement.
- Pour voir tous les textes encore provisoires : lancez le site en local (`npm run dev`) et ajoutez `?draft=1` à la fin de l'adresse ; ils apparaissent surlignés en jaune. Sur le site en ligne, ce mode est désactivé.

## « Ma commande » (le panier)

Sur chaque création, le client touche « Ajouter à ma commande », puis règle la quantité (− / +). « Ma commande » s'ouvre depuis l'en-tête (icône sac et compteur), le bouton flottant sur mobile ou la section « Commander ». Le client y voit ses créations, les quantités, le prix unitaire, le total, et peut retirer une création. Le site calcule le total et rédige le message WhatsApp, par exemple :

> Bonjour WITISUSHI, je souhaite commander :
> • 2 × Crunchy Truite Avocat (6 pièces)
> • 1 × Makis Truite Frite Avocat (6 pièces)
> Total : 335 DH.

Rien n'est payé en ligne : la commande se confirme sur WhatsApp. La formulation du message se change dans `src/content/fr.json`, clés `whatsapp.messageCart` et `whatsapp.messageCartLine` (gardez `{lines}`, `{total}`, `{qty}`, `{name}` et `{pieces}`).

## Changer le numéro WhatsApp

Fichier : `src/config/site.ts`

```ts
whatsappNumber: digits(env.PUBLIC_WHATSAPP_NUMBER || '33679746018'),
whatsappDisplay: '+33 6 79 74 60 18',
```

- Le premier numéro sert aux liens : format international, **sans « + », sans espaces**.
- Le second est celui qui s'affiche dans le footer.
- Si une variable `PUBLIC_WHATSAPP_NUMBER` existe dans Netlify, c'est elle qui est utilisée.

## Renseigner Instagram et TikTok

Dans Netlify → *Environment variables* : `PUBLIC_INSTAGRAM_URL`, `PUBLIC_TIKTOK_URL` et `PUBLIC_FACEBOOK_URL`, avec l'adresse complète (`https://…`). Relancez ensuite un déploiement (*Deploys → Trigger deploy*).

---

## Valider ou refuser un avis

Chaque nouvel avis arrive **invisible**, au statut `pending`, et vous recevez un e-mail.

1. Connectez-vous sur **supabase.com**, puis ouvrez le projet WITISUSHI.
2. Menu de gauche : **Table Editor**, puis table **reviews**.
3. Repérez l'avis : sa colonne `status` vaut `pending`. Cliquez sur `photo_path` pour voir la photo, s'il y en a une.
4. Double-cliquez sur la case `status` et choisissez :
   - **`approved`** pour le publier (il apparaît sur le site en moins d'une minute, sans redéploiement) ;
   - **`rejected`** pour le refuser (il reste archivé et n'est jamais affiché).
5. Cliquez sur **Save**.

Pour retirer un avis déjà publié, repassez-le à `rejected`. Si un client demande la suppression de son avis, supprimez la ligne : clic droit, puis **Delete row**.

### Message à envoyer au client après une commande

> Merci pour votre commande ! Votre avis compte : https://[domaine]/avis

Le QR code imprimable qui mène à la même page se trouve dans `public/assets/qr-avis.svg`.

## Partager la carte

- Lien de la carte : **https://witisushi.netlify.app/menu** (remplacer par le domaine final). Collé dans WhatsApp, Instagram ou un SMS, il affiche un aperçu « La carte — WITISUSHI » puis ouvre la carte.
- Lien d'une création précise : ajouter `?c=` et l'identifiant du produit, par exemple **/menu?c=crunchy-thon-avocat** : la fiche de la création s'ouvre directement.
- Sur le site, le bouton « Partager la carte » (et « Partager » dans chaque fiche) ouvre le partage du téléphone, ou copie le lien sur ordinateur.


## Regrouper les créations par rubrique (ex. « Crunchy Selection »)

1. Ouvrez **/admin**, onglet de la carte, puis la fiche d'une création.
2. Dans **Rubrique de la carte**, tapez le nom de la rubrique (ex. `Crunchy Selection`). Les rubriques déjà utilisées vous sont proposées.
3. Enregistrez, faites de même pour les autres créations, puis cliquez sur **Publier**.

Sur le site, les créations d'une même rubrique sont regroupées sous un titre. Dès **deux rubriques**, une barre de navigation
apparaît au-dessus du menu (collante sur mobile). Laissez le champ vide pour ne pas utiliser de rubrique.
