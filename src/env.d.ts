/// <reference types="astro/client" />
interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_WHATSAPP_NUMBER?: string;
  readonly PUBLIC_INSTAGRAM_URL?: string;
  readonly PUBLIC_TIKTOK_URL?: string;
  readonly PUBLIC_STAGING?: string;
  readonly PUBLIC_SUPABASE_URL?: string;
  readonly PUBLIC_SUPABASE_ANON_KEY?: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_PLAUSIBLE_DOMAIN?: string;
}
interface Window {
  plausible?: (event: string, opts?: { props?: Record<string, string> }) => void;
  turnstile?: { render: (el: HTMLElement | string, o: Record<string, unknown>) => string; reset: (id?: string) => void };
}
