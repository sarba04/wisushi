/**
 * POST /.netlify/functions/publish-site — bouton « Publier sur le site » du back office.
 * 1. Vérifie le jeton de session Supabase de l'appelant (Authorization: Bearer <access_token>).
 * 2. Vérifie qu'il figure dans public.admins.
 * 3. Déclenche un nouveau build Netlify via le Build Hook (URL secrète, jamais envoyée au navigateur).
 * Variables : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NETLIFY_BUILD_HOOK.
 */
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async (req: Request) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NETLIFY_BUILD_HOOK } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return json(503, { error: 'not_configured' });
  if (!NETLIFY_BUILD_HOOK) return json(503, { error: 'no_build_hook' });

  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return json(401, { error: 'auth' });

  // 1. Qui appelle ? (Supabase valide la signature et l'expiration du jeton)
  const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${token}` } });
  if (!userRes.ok) return json(401, { error: 'auth' });
  const user = (await userRes.json()) as { id?: string };
  if (!user.id) return json(401, { error: 'auth' });

  // 2. Est-ce un administrateur ?
  const adminRes = await fetch(`${SUPABASE_URL}/rest/v1/admins?select=user_id&user_id=eq.${encodeURIComponent(user.id)}`, {
    headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
  });
  const rows = adminRes.ok ? ((await adminRes.json()) as unknown[]) : [];
  if (!rows.length) return json(403, { error: 'forbidden' });

  // 3. Nouveau build
  const hook = await fetch(NETLIFY_BUILD_HOOK, { method: 'POST' });
  return hook.ok ? json(202, { ok: true }) : json(502, { error: 'hook' });
};
