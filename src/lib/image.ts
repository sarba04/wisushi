/** Chemins des images produits (kit fourni : public/assets/products/<nom>-<largeur>.webp). */
export const PRODUCT_WIDTHS = [480, 800, 1280] as const;

export const productSrc = (name: string, w: number) => `/assets/products/${name}-${w}.webp`;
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
