/**
 * POST /.netlify/functions/submit-review
 * Vérifie le honeypot, le jeton Cloudflare Turnstile (secret côté serveur uniquement), la limite
 * de 3 envois / IP / jour, valide les champs, téléverse la photo WebP et insère l'avis en 'pending'.
 * Variables : SUPABASE_SERVICE_ROLE_KEY (obligatoire), IP_HASH_SALT, TURNSTILE_SECRET_KEY (optionnelle, active Turnstile).
 */
import products from '../../src/data/products.json';

const MAX_PHOTO = 1.5 * 1024 * 1024;
const NAME = /^\p{L}[\p{L}'’ -]{0,28}\s+\p{L}\.?$/u;
const LOCAL_IDS = new Set(products.map((p) => p.id));
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async (req: Request) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  const { SUPABASE_SERVICE_ROLE_KEY, TURNSTILE_SECRET_KEY, IP_HASH_SALT = '' } = process.env;
  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.PUBLIC_SUPABASE_URL || 'https://qzyqwhrdqgrphjaonqjn.supabase.co';
  if (!SUPABASE_SERVICE_ROLE_KEY) return json(503, { error: 'not_configured' });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json(400, { error: 'json' }); }

  // 1. Honeypot : on répond « succès » sans rien enregistrer.
  if (typeof b.website === 'string' && b.website.trim()) return json(201, { ok: true });

  // 2. Validation
  const rating = Number(b.rating);
  const name = String(b.display_name ?? '').trim();
  const comment = String(b.comment ?? '').trim();
  const productId = b.product_id ? String(b.product_id) : null;
  const errors: string[] = [];
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.push('rating');
  if (!NAME.test(name)) errors.push('display_name');
  if (comment.length < 20 || comment.length > 500) errors.push('comment');
  if (b.consent !== true) errors.push('consent');
  if (errors.length) return json(422, { error: 'validation', fields: errors });

  // 3. Turnstile
  const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
  // Turnstile est vérifié dès que TURNSTILE_SECRET_KEY est renseignée (honeypot + limite par IP restent actifs sinon).
  const verify = !TURNSTILE_SECRET_KEY ? { success: true } : await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: String(b.turnstileToken ?? ''), remoteip: ip }),
  }).then((r) => r.json() as Promise<{ success: boolean }>).catch(() => ({ success: false }));
  if (!verify.success) return json(403, { error: 'captcha' });

  const sb = (path: string, init: RequestInit = {}) => fetch(`${SUPABASE_URL}${path}`, {
    ...init, headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, ...(init.headers || {}) },
  });

  // Création commandée : doit exister dans la carte (table products, gérée depuis /admin ; repli products.json).
  if (productId) {
    const r = await sb(`/rest/v1/products?select=id&id=eq.${encodeURIComponent(productId)}`).catch(() => null);
    const known = r?.ok ? ((await r.json()) as unknown[]).length > 0 : LOCAL_IDS.has(productId);
    if (!known) return json(422, { error: 'validation', fields: ['product_id'] });
  }

  // 4. Limite de fréquence : 3 envois par IP sur 24 h
  const ipHash = await sha256(`${IP_HASH_SALT}:${ip}`);
  const since = new Date(Date.now() - 86400000).toISOString();
  const countRes = await sb(`/rest/v1/reviews?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}`, {
    method: 'HEAD', headers: { Prefer: 'count=exact' },
  });
  const count = Number(countRes.headers.get('content-range')?.split('/')[1] ?? 0);
  if (count >= 3) return json(429, { error: 'rate_limited' });

  // 5. Photo (déjà compressée en WebP côté client ; re-contrôle du type et du poids)
  let photoPath: string | null = null;
  if (typeof b.photo === 'string' && b.photo) {
    const m = /^data:image\/webp;base64,([A-Za-z0-9+/=]+)$/.exec(b.photo);
    if (!m) return json(422, { error: 'validation', fields: ['photo'] });
    const bytes = Buffer.from(m[1], 'base64');
    const isWebp = bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isWebp || bytes.length > MAX_PHOTO) return json(422, { error: 'validation', fields: ['photo'] });
    photoPath = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.webp`;
    const up = await sb(`/storage/v1/object/review-photos/${photoPath}`, { method: 'POST', headers: { 'Content-Type': 'image/webp' }, body: bytes });
    if (!up.ok) return json(502, { error: 'upload' });
  }

  // 6. Insertion, toujours en 'pending'
  const ins = await sb('/rest/v1/reviews', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ rating, display_name: name, product_id: productId, comment, photo_path: photoPath, consent: true, status: 'pending', ip_hash: ipHash }),
  });
  if (!ins.ok) return json(502, { error: 'insert' });
  return json(201, { ok: true });
};

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
}
