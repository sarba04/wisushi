import { site } from '../config/site';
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
  /** Épuisé : reste affiché sur la carte, sans pouvoir être commandé. */
  soldOut?: boolean;
  /** En vedette : présenté en premier, avec la mention « En vedette ». */
  featured?: boolean;
  /** Rubrique de la carte (ex. « Crunchy Selection »), saisie dans /admin. Vide : pas de rubrique. */
  category?: string;
}

/**
 * États d'une création, stockés dans la colonne « badge » (mots-clés séparés par un espace) :
 * « epuise » et/ou « vedette ». Aucun changement de schéma nécessaire.
 */
export const parseBadge = (badge = '') => {
  const k = badge.split(/[\s,]+/).filter(Boolean);
  const low = k.map((x) => x.toLowerCase());
  const cat = k.find((x) => x.toLowerCase().startsWith('rubrique:'));
  return {
    soldOut: low.includes('epuise'),
    featured: low.includes('vedette'),
    category: cat ? cat.slice(9).replace(/_/g, ' ').trim() : '',
  };
};
/** La rubrique est stockée comme « rubrique:Crunchy_Selection » (espaces → « _ ») à côté des états. */
export const makeBadge = (s: { soldOut?: boolean; featured?: boolean; category?: string }) => {
  const cat = (s.category ?? '').trim().replace(/[\s,]+/g, '_').slice(0, 40);
  return [s.featured && 'vedette', s.soldOut && 'epuise', cat && `rubrique:${cat}`].filter(Boolean).join(' ');
};

interface Row {
  id: string; name: string; pieces: number; price: number; currency: string; description: string; image: string;
  image_alt: string; focal_point: string; badge: string; available: boolean; sort_order: number;
}

export const fromRow = (r: Row): Product => ({
  id: r.id, name: r.name, pieces: r.pieces, price: r.price, currency: r.currency || 'DH', description: r.description ?? '',
  image: r.image ?? '', imageAlt: r.image_alt ?? '', focalPoint: r.focal_point || '50% 50%', badge: r.badge ?? '',
  available: r.available, order: r.sort_order, ...parseBadge(r.badge ?? ''),
});

let cache: Promise<Product[]> | null = null;

/** Tous les produits (disponibles ou non), triés par ordre d'affichage. */
export const getProducts = () => (cache ??= load());

/** Produits visibles sur le site : en vedette d'abord, puis dans l'ordre choisi. */
export const getAvailableProducts = async () =>
  (await getProducts()).filter((p) => p.available).sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.order - b.order);

/** Produits qu'on peut commander (visibles et non épuisés). */
export const getOrderableProducts = async () => (await getAvailableProducts()).filter((p) => !p.soldOut);

async function load(): Promise<Product[]> {
  const url = site.supabase.url;
  const key = site.supabase.anonKey;
  const sorted = (list: Product[]) => [...list].sort((a, b) => a.order - b.order);
  if (!url || !key) return sorted((local as Product[]).map((p) => ({ ...p, ...parseBadge(p.badge) })));
  const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/products?select=*&order=sort_order.asc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  }).catch((e) => { throw new Error(`Carte : Supabase injoignable (${e}). Build interrompu.`); });
  if (!res.ok) throw new Error(`Carte : Supabase a répondu ${res.status}. Build interrompu.`);
  return sorted(((await res.json()) as Row[]).map(fromRow));
}
