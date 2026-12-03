/**
 * Source unique de la carte, lue AU BUILD.
 * - Supabase configuré (PUBLIC_SUPABASE_URL + PUBLIC_SUPABASE_ANON_KEY) : table public.products,
 *   modifiée depuis le back office (/admin), puis « Publier » relance le build Netlify.
 * - Sinon : src/data/products.json (mode sans base de données).
 * Si Supabase est configuré mais injoignable, le build ÉCHOUE volontairement : Netlify garde alors
 * la version en ligne, plutôt que de publier une carte périmée.
 */
import local from '../data/products.json';

export interface Product {
  id: string; name: string; pieces: number; price: number; currency: string; description?: string;
  image?: string; imageAlt?: string; focalPoint?: string; badge?: string; available: boolean; order: number;
}

interface Row {
  id: string; name: string; pieces: number; price: number; currency: string; description: string; image: string;
  image_alt: string; focal_point: string; badge: string; available: boolean; sort_order: number;
}

export const fromRow = (r: Row): Product => ({
  id: r.id, name: r.name, pieces: r.pieces, price: r.price, currency: r.currency || 'DH', description: r.description ?? '',
  image: r.image ?? '', imageAlt: r.image_alt ?? '', focalPoint: r.focal_point || '50% 50%', badge: r.badge ?? '',
  available: r.available, order: r.sort_order,
});

let cache: Promise<Product[]> | null = null;

/** Tous les produits (disponibles ou non), triés par ordre d'affichage. */
export const getProducts = () => (cache ??= load());

/** Produits visibles sur le site. */
export const getAvailableProducts = async () => (await getProducts()).filter((p) => p.available);

async function load(): Promise<Product[]> {
  const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
  const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
  const sorted = (list: Product[]) => [...list].sort((a, b) => a.order - b.order);
  if (!url || !key) return sorted(local as Product[]);
  const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/products?select=*&order=sort_order.asc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  }).catch((e) => { throw new Error(`Carte : Supabase injoignable (${e}). Build interrompu.`); });
  if (!res.ok) throw new Error(`Carte : Supabase a répondu ${res.status}. Build interrompu.`);
  return sorted(((await res.json()) as Row[]).map(fromRow));
}
