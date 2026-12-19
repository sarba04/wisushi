/** Emplacement de la galerie de la carte dans le stockage Supabase (partagé entre le site et l'admin). */
export const GALLERY_BUCKET = 'product-photos';
export const GALLERY_PREFIX = 'galerie/';

/** Regroupe les fichiers <base>-<largeur>.webp par base (une entrée par photo), triés par nom. */
export const galleryBases = (names: string[]) =>
  [...new Set(names.map((n) => n.match(/^(.+)-\d+\.webp$/)?.[1]).filter((b): b is string => !!b))].sort();
