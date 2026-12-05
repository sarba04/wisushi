/**
 * Chemins des images produits, toujours en 3 largeurs WebP :
 * - kit fourni : nom court → public/assets/products/<nom>-<largeur>.webp ;
 * - back office : URL Supabase Storage (préfixe) → <préfixe>-<largeur>.webp.
 */
export const PRODUCT_WIDTHS = [480, 800, 1280] as const;

export const productSrc = (name: string, w: number) =>
  /^https?:\/\//.test(name) ? `${name}-${w}.webp` : `/assets/products/${name}-${w}.webp`;
export const productSrcset = (name: string) =>
  PRODUCT_WIDTHS.map((w) => `${productSrc(name, w)} ${w}w`).join(', ');

/**
 * Compression côté client d'une photo d'avis : WebP, 1200 px max, qualité 0,8.
 * Le ré-encodage via canvas supprime toutes les métadonnées (EXIF, GPS).
 */
export async function compressImage(file: File, max = 1200, quality = 0.8): Promise<Blob> {
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.drawImage(bitmap, 0, 0, w, h);
  if ('close' in bitmap) (bitmap as ImageBitmap).close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', quality));
  if (!blob || blob.type !== 'image/webp') throw new Error('webp');
  return blob;
}

/**
 * Photo produit (back office) : WebP à une largeur donnée (jamais agrandie), qualité 0,82, sans métadonnées.
 */
export async function resizeToWidth(file: File, width: number, quality = 0.82): Promise<Blob> {
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, width / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', quality));
  if (!blob || blob.type !== 'image/webp') throw new Error('webp');
  return blob;
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    } catch { /* HEIC non décodable par createImageBitmap : repli sur <img> (Safari le sait) */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Visuels d'ambiance (ingrédients, gestes, textures — jamais présentés comme un produit) : public/assets/ambiance/<nom>-<largeur>.webp. */
export const ambianceSrc = (name: string, w: number) => `/assets/ambiance/${name}-${w}.webp`;
export const ambianceSrcset = (name: string) => PRODUCT_WIDTHS.map((w) => `${ambianceSrc(name, w)} ${w}w`).join(', ');
/** Sélectionne le bon dossier selon le visuel : produit (kit / back office) ou ambiance. */
export const isAmbiance = (name: string) => /^(craft|social)-/.test(name);
export const anySrc = (name: string, w: number) => (isAmbiance(name) ? ambianceSrc(name, w) : productSrc(name, w));
export const anySrcset = (name: string) => (isAmbiance(name) ? ambianceSrcset(name) : productSrcset(name));
