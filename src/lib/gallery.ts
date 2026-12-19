import { site } from '../config/site';
import { getProducts } from './products';
import { GALLERY_BUCKET, GALLERY_PREFIX, galleryBases } from './gallery-paths';
/**
 * Galerie d'aperçus de la carte, lue AU BUILD. Elle est indépendante des créations :
 * aucune photo n'est rattachée à un nom (demande du client, réunion de décembre 2026).
 * - Supabase configuré : fichiers du dossier galerie/ du stockage product-photos, gérés depuis /admin
 *   (onglet « La carte », bloc « Galerie »). Chaque photo existe en 3 largeurs : <base>-480/800/1280.webp.
 *   Ordre : celui des noms de fichiers (horodatage d'envoi), donc la plus ancienne en premier.
 * - Sinon, ou si la galerie est vide : les photos des créations de products.json (mode sans base de données).
 */
export interface GalleryPhoto { src: string; focal: string }

let cache: Promise<GalleryPhoto[]> | null = null;
export const getGallery = () => (cache ??= load());

async function load(): Promise<GalleryPhoto[]> {
  const { url, anonKey } = site.supabase;
  if (url && anonKey) {
    const base = url.replace(/\/$/, '');
    const res = await fetch(`${base}/storage/v1/object/list/${GALLERY_BUCKET}`, {
      method: 'POST',
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix: GALLERY_PREFIX, limit: 200, sortBy: { column: 'name', order: 'asc' } }),
    }).catch(() => null);
    if (res?.ok) {
      const files = (await res.json()) as { name: string }[];
      const photos = galleryBases(files.map((f) => f.name))
        .map((b) => ({ src: `${base}/storage/v1/object/public/${GALLERY_BUCKET}/${GALLERY_PREFIX}${b}`, focal: '50% 50%' }));
      if (photos.length) return photos;
    }
  }
  // Secours : les photos des créations, sans leurs noms.
  return (await getProducts()).filter((p) => p.available && p.image).map((p) => ({ src: p.image!, focal: p.focalPoint ?? '50% 50%' }));
}
