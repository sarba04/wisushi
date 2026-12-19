/**
 * Client Supabase minimal du back office (aucune dépendance) : Auth (mot de passe, rafraîchissement,
 * récupération), REST (PostgREST) et Storage. Toutes les autorisations sont appliquées par la base
 * (RLS + public.is_admin()) : ce client ne fait que porter le jeton de session.
 */
export interface Session { access_token: string; refresh_token: string; expires_at: number; user: { id: string; email?: string } }

const KEY = 'wt-admin-session';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export class Sb {
  session: Session | null = null;

  constructor(public url: string, private anon: string) {
    try { this.session = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { this.session = null; }
  }

  private save(s: Session | null) {
    this.session = s;
    if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY);
  }

  private async auth(path: string, body: unknown, method = 'POST', token?: string) {
    const res = await fetch(`${this.url}/auth/v1/${path}`, {
      method,
      headers: { apikey: this.anon, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, data.error_description || data.msg || data.message || data.error || `HTTP ${res.status}`);
    return data;
  }

  private fromToken(d: { access_token: string; refresh_token: string; expires_in?: number; expires_at?: number; user: Session['user'] }): Session {
    return { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at ?? Math.floor(Date.now() / 1000) + (d.expires_in ?? 3600), user: d.user };
  }

  async signIn(email: string, password: string) {
    this.save(this.fromToken(await this.auth('token?grant_type=password', { email, password })));
  }

  async signOut() {
    const t = this.session?.access_token;
    this.save(null);
    if (t) await this.auth('logout', {}, 'POST', t).catch(() => {});
  }

  /** Lien « mot de passe oublié » envoyé par e-mail, qui ramène sur /admin. */
  recover(email: string, redirectTo: string) {
    return this.auth(`recover?redirect_to=${encodeURIComponent(redirectTo)}`, { email });
  }

  async setPassword(password: string) {
    await this.auth('user', { password }, 'PUT', await this.token());
  }

  /** Retour d'un lien e-mail (invitation, récupération) : la session arrive dans le fragment d'URL. */
  async consumeHash(): Promise<string | null> {
    const h = new URLSearchParams(location.hash.slice(1));
    const access = h.get('access_token'), refresh = h.get('refresh_token');
    if (!access || !refresh) return h.get('error_description');
    const user = await fetch(`${this.url}/auth/v1/user`, { headers: { apikey: this.anon, Authorization: `Bearer ${access}` } }).then((r) => r.json());
    this.save(this.fromToken({ access_token: access, refresh_token: refresh, expires_in: Number(h.get('expires_in') || 3600), user }));
    history.replaceState(null, '', location.pathname);
    return h.get('type');
  }

  /** Jeton valide (rafraîchi s'il expire dans moins d'une minute). */
  async token(): Promise<string> {
    const s = this.session;
    if (!s) throw new ApiError(401, 'Session expirée');
    if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    try {
      this.save(this.fromToken(await this.auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token })));
      return this.session!.access_token;
    } catch (e) {
      this.save(null);
      throw e;
    }
  }

  async rest<T = unknown>(path: string, init: RequestInit & { prefer?: string } = {}): Promise<T> {
    const { prefer, ...rest } = init;
    const res = await fetch(`${this.url}/rest/v1/${path}`, {
      ...rest,
      headers: { apikey: this.anon, Authorization: `Bearer ${await this.token()}`, 'Content-Type': 'application/json',
        ...(prefer ? { Prefer: prefer } : {}), ...(rest.headers || {}) },
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new ApiError(res.status, d.message || d.hint || `HTTP ${res.status}`);
    }
    return res.status === 204 ? (undefined as T) : res.json();
  }

  /** Nombre de lignes (en-tête Content-Range, sans télécharger les données). */
  async count(table: string, query: string): Promise<number> {
    const res = await fetch(`${this.url}/rest/v1/${table}?select=id&${query}`, {
      method: 'HEAD', headers: { apikey: this.anon, Authorization: `Bearer ${await this.token()}`, Prefer: 'count=exact' },
    });
    return Number(res.headers.get('content-range')?.split('/')[1] ?? 0) || 0;
  }

  async upload(bucket: string, path: string, blob: Blob) {
    const res = await fetch(`${this.url}/storage/v1/object/${bucket}/${path}`, {
      method: 'POST',
      headers: { apikey: this.anon, Authorization: `Bearer ${await this.token()}`, 'Content-Type': blob.type, 'x-upsert': 'true', 'Cache-Control': '31536000' },
      body: blob,
    });
    if (!res.ok) throw new ApiError(res.status, (await res.json().catch(() => ({}))).message || `Envoi refusé (${res.status})`);
  }

  async remove(bucket: string, paths: string[]) {
    if (!paths.length) return;
    await fetch(`${this.url}/storage/v1/object/${bucket}`, {
      method: 'DELETE',
      headers: { apikey: this.anon, Authorization: `Bearer ${await this.token()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes: paths }),
    });
  }

  /** Fichiers d'un dossier du stockage (noms relatifs au dossier). */
  async list(bucket: string, prefix: string): Promise<{ name: string }[]> {
    const res = await fetch(`${this.url}/storage/v1/object/list/${bucket}`, {
      method: 'POST',
      headers: { apikey: this.anon, Authorization: `Bearer ${await this.token()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 500, sortBy: { column: 'name', order: 'asc' } }),
    });
    if (!res.ok) throw new ApiError(res.status, `Liste refusée (${res.status})`);
    return res.json();
  }

  publicUrl(bucket: string, path: string) {
    return `${this.url}/storage/v1/object/public/${bucket}/${path}`;
  }
}
