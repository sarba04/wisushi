import type { APIRoute } from 'astro';
import { site } from '../config/site';
/** Staging : tout est bloqué. Production (PUBLIC_STAGING=false) : indexation + sitemap. */
export const GET: APIRoute = () =>
  new Response(site.isStaging ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site.domain}/sitemap.xml\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
