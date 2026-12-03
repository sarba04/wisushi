/**
 * Notification e-mail à chaque nouvel avis.
 * Supabase > Database > Webhooks : INSERT sur public.reviews → POST vers /.netlify/functions/review-notify
 * avec l'en-tête « x-webhook-secret: <REVIEW_WEBHOOK_SECRET> ». Envoi via l'API Resend.
 * Variables : REVIEW_WEBHOOK_SECRET, RESEND_API_KEY, REVIEW_NOTIFY_TO, REVIEW_NOTIFY_FROM.
 */
export default async (req: Request) => {
  const { REVIEW_WEBHOOK_SECRET, RESEND_API_KEY, REVIEW_NOTIFY_TO, REVIEW_NOTIFY_FROM } = process.env;
  const SITE = (process.env.PUBLIC_SITE_URL || process.env.URL || '').replace(/\/$/, '');
  if (req.method !== 'POST') return new Response('method', { status: 405 });
  if (!REVIEW_WEBHOOK_SECRET || req.headers.get('x-webhook-secret') !== REVIEW_WEBHOOK_SECRET) return new Response('forbidden', { status: 403 });
  if (!RESEND_API_KEY || !REVIEW_NOTIFY_TO || !REVIEW_NOTIFY_FROM) return new Response('not configured', { status: 503 });

  const { record } = (await req.json()) as { record?: Record<string, unknown> };
  if (!record) return new Response('no record', { status: 400 });
  const esc = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const stars = '★'.repeat(Number(record.rating) || 0) + '☆'.repeat(5 - (Number(record.rating) || 0));
  const html = `<p><strong>Nouvel avis à modérer</strong> (statut : ${esc(record.status)})</p>
<p>${stars} — ${esc(record.display_name)}${record.product_id ? ` — ${esc(record.product_id)}` : ''}</p>
<blockquote>${esc(record.comment)}</blockquote>
<p>${record.photo_path ? 'Avec photo.' : 'Sans photo.'}</p>
<p>Pour publier ou refuser : <a href="${esc(SITE)}/admin">ouvrir le back office</a>.</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: REVIEW_NOTIFY_FROM, to: [REVIEW_NOTIFY_TO], subject: `WITISUSHI — nouvel avis ${stars}`, html }),
  });
  return new Response(res.ok ? 'ok' : 'mail error', { status: res.ok ? 200 : 502 });
};
