/**
 * Back office WITISUSHI — logique de la page /admin.
 * Aucun texte en dur : tout vient de fr.json (section « admin ») via data-i18n.
 * Toutes les données affichées passent par textContent (jamais innerHTML) : aucun risque d'injection
 * depuis un avis client.
 */
import { Sb, ApiError } from './sb';
import { PRODUCT_WIDTHS, productSrc, resizeToWidth } from '../../lib/image';
import { parseBadge, makeBadge } from '../../lib/products';
import { GALLERY_PREFIX, galleryBases } from '../../lib/gallery-paths';

type Dict = Record<string, string>;
type Status = 'pending' | 'approved' | 'rejected';
interface Review { id: string; created_at: string; rating: number; display_name: string; product_id: string | null; comment: string; photo_path: string | null; status: Status }
interface Prod {
  id: string; name: string; pieces: number; price: number; currency: string; description: string; image: string;
  image_alt: string; focal_point: string; badge: string; available: boolean; sort_order: number; _new?: boolean;
}

const PAGE = 20;
const PHOTO_BUCKET = 'product-photos';
const DIRTY = 'wt-admin-dirty';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const fill = (s: string, v: Record<string, string | number>) => Object.entries(v).reduce((a, [k, x]) => a.replaceAll(`{${k}}`, String(x)), s);

export async function initAdmin() {
  const body = document.body;
  const cfg = JSON.parse(body.dataset.cfg || '{}') as { url: string; anon: string; reviewUrl: string; bucket: string };
  const tx = JSON.parse(body.dataset.i18n || '{}') as Dict;

  /* — Écrans — */
  const show = (name: string) => {
    $('[data-boot]').hidden = true;
    $$<HTMLElement>('[data-screen]').forEach((el) => (el.hidden = el.dataset.screen !== name));
    const first = $<HTMLInputElement>(`[data-screen="${name}"] input`);
    if (first && name !== 'app') first.focus();
  };
  let toastTimer = 0;
  const toast = (msg: string) => {
    const el = $('[data-atoast]');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => (el.hidden = true), 3500);
  };
  const fail = (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) { show('login'); return; }
    toast(fill(tx.error, { message: e instanceof Error ? e.message : String(e) }));
  };

  if (!cfg.url || !cfg.anon) return show('config');
  const sb = new Sb(cfg.url, cfg.anon);

  /* — Authentification — */
  let hashType: string | null = null;
  if (/access_token|error_description/.test(location.hash)) hashType = await sb.consumeHash().catch(() => null);

  $$<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => show(b.dataset.go!)));

  $<HTMLFormElement>('[data-login]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget as HTMLFormElement;
    const err = $('[data-err]', f);
    const btn = $<HTMLButtonElement>('button[type=submit]', f);
    err.textContent = '';
    btn.disabled = true;
    try {
      await sb.signIn(String(f.email.value).trim(), String(f.password.value));
      f.reset();
      await enter();
    } catch (ex) {
      err.textContent = ex instanceof ApiError && ex.status >= 400 && ex.status < 500 ? tx.badLogin : tx.network;
    } finally { btn.disabled = false; }
  });

  $<HTMLFormElement>('[data-recover]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget as HTMLFormElement;
    // Même message que le compte existe ou non (aucune information sur les comptes).
    await sb.recover(String(f.email.value).trim(), `${location.origin}/admin`).catch(() => {});
    $('[data-err]', f).textContent = tx.recoverSent;
  });

  $<HTMLFormElement>('[data-newpw]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget as HTMLFormElement;
    const err = $('[data-err]', f);
    const pw = String(f.password.value);
    if (pw.length < 8) { err.textContent = tx.pwTooShort; return; }
    try { await sb.setPassword(pw); f.reset(); await enter(); } catch (ex) { err.textContent = ex instanceof Error ? ex.message : tx.network; }
  });

  $('[data-logout]').addEventListener('click', async () => {
    await sb.signOut();
    $('[data-who]').hidden = true;
    show('login');
  });

  /* Mon compte : changer le mot de passe. Le mot de passe actuel est d'abord vérifié par une reconnexion. */
  $<HTMLFormElement>('[data-account]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget as HTMLFormElement;
    const err = $('[data-err]', f);
    const btn = $<HTMLButtonElement>('button[type="submit"]', f);
    const current = String(f.current.value), pw = String(f.password.value), confirm = String(f.confirm.value);
    if (pw.length < 8) { err.textContent = tx.pwTooShort; return; }
    if (pw !== confirm) { err.textContent = tx.pwMismatch; return; }
    if (pw === current) { err.textContent = tx.pwSame; return; }
    const email = sb.session?.user.email ?? '';
    btn.disabled = true;
    err.textContent = tx.pwChanging;
    try {
      try { await sb.signIn(email, current); } catch { err.textContent = tx.badCurrentPw; return; }
      await sb.setPassword(pw);
      f.reset();
      err.textContent = tx.pwChanged;
      toast(tx.pwChanged);
    } catch (ex) {
      err.textContent = ex instanceof Error ? ex.message : tx.network;
    } finally {
      btn.disabled = false;
    }
  });

  let started = false;
  async function enter() {
    try {
      const me = await sb.rest<{ user_id: string }[]>(`admins?select=user_id&user_id=eq.${sb.session!.user.id}`);
      $('[data-who]').hidden = false;
      $('[data-email]').textContent = sb.session!.user.email ?? '';
      $<HTMLInputElement>('[data-account-email]').value = sb.session!.user.email ?? '';
      if (!me.length) return show('denied');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return show('login');
      return fail(e);
    }
    show('app');
    if (started) return;
    started = true;
    initTabs();
    initShare();
    await loadProducts();
    await loadGallery();
    await loadReviews(true);
  }

  /* — Onglets (clavier : flèches gauche / droite) — */
  function initTabs() {
    const tabs = $$<HTMLButtonElement>('[data-tab]');
    // Menu déroulant (mobile et tablette) : bouton qui affiche la rubrique en cours et ouvre la liste.
    const dd = $('[data-navdd]');
    const ddBtn = $<HTMLButtonElement>('[data-navdd-btn]');
    const isDropdown = () => getComputedStyle(ddBtn).display !== 'none';
    const setOpen = (on: boolean, focusSel = false) => {
      dd.toggleAttribute('data-open', on);
      ddBtn.setAttribute('aria-expanded', String(on));
      if (on && focusSel) tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.focus();
    };
    ddBtn.addEventListener('click', () => setOpen(!dd.hasAttribute('data-open'), true));
    document.addEventListener('click', (e) => { if (!dd.contains(e.target as Node)) setOpen(false); });
    dd.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dd.hasAttribute('data-open')) { setOpen(false); ddBtn.focus(); } });
    const select = (tab: HTMLButtonElement, focus = false) => {
      $('[data-navdd-current]').textContent = tab.firstChild?.textContent?.trim() ?? '';
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $(`[data-panel="${t.dataset.tab}"]`).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => {
        select(t);
        if (isDropdown()) { setOpen(false); ddBtn.focus(); window.scrollTo({ top: 0 }); }
      });
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
  }

  /* =====================================================================
     Avis
     ===================================================================== */
  let filter: Status = 'pending';
  let offset = 0;
  const rlist = $('[data-rlist]');
  const names = () => new Map(products.map((p) => [p.id, p.name]));

  $$<HTMLButtonElement>('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.filter as Status;
    $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    loadReviews(true);
  }));
  $('[data-refresh]').addEventListener('click', () => loadReviews(true));
  $('[data-rmore]').addEventListener('click', () => loadReviews(false));

  async function refreshCounts() {
    const statuses: Status[] = ['pending', 'approved', 'rejected'];
    const counts = await Promise.all(statuses.map((s) => sb.count('reviews', `status=eq.${s}`).catch(() => 0)));
    statuses.forEach((s, i) => ($(`[data-count="${s}"]`).textContent = `(${counts[i]})`));
    const badge = $('[data-count-pending]');
    badge.textContent = String(counts[0]);
    badge.hidden = counts[0] === 0;
    const badge2 = $('[data-count-pending-btn]');
    badge2.textContent = String(counts[0]);
    badge2.hidden = counts[0] === 0;
  }

  async function loadReviews(reset: boolean) {
    if (reset) { offset = 0; rlist.textContent = ''; }
    try {
      const rows = await sb.rest<Review[]>(`reviews?select=id,created_at,rating,display_name,product_id,comment,photo_path,status&status=eq.${filter}&order=created_at.desc&limit=${PAGE}&offset=${offset}`);
      offset += rows.length;
      rows.forEach((r) => rlist.append(reviewEl(r)));
      const empty = $('[data-rempty]');
      empty.hidden = rlist.children.length > 0;
      empty.textContent = tx[`empty${filter[0].toUpperCase()}${filter.slice(1)}`];
      $('[data-rmore]').hidden = rows.length < PAGE;
      refreshCounts();
    } catch (e) { fail(e); }
  }

  function reviewEl(r: Review) {
    const li = ($<HTMLTemplateElement>('[data-tpl-review]').content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    $('[data-r-stars]', li).textContent = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
    $('[data-r-stars]', li).setAttribute('aria-label', `${r.rating} / 5`);
    $('[data-r-name]', li).textContent = r.display_name;
    const date = $<HTMLTimeElement>('[data-r-date]', li);
    date.dateTime = r.created_at;
    date.textContent = new Date(r.created_at).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    $('[data-r-product]', li).textContent = (r.product_id && names().get(r.product_id)) || tx.noProduct;
    $('[data-r-text]', li).textContent = r.comment;
    if (r.photo_path) {
      const a = $<HTMLAnchorElement>('[data-r-photo]', li);
      a.href = sb.publicUrl(cfg.bucket, r.photo_path);
      a.hidden = false;
      const img = $<HTMLImageElement>('img', a);
      img.src = a.href;
      img.alt = tx.photo;
    }
    const actions = $('[data-r-actions]', li);
    const btn = (label: string, cls: string, fn: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `abtn ${cls}`;
      b.textContent = label;
      b.addEventListener('click', async () => { $$<HTMLButtonElement>('button', actions).forEach((x) => (x.disabled = true)); await fn(); });
      actions.append(b);
    };
    if (r.status !== 'approved') btn(tx.approve, 'abtn--primary', () => setStatus(r, 'approved', li));
    if (r.status === 'pending') btn(tx.reject, 'abtn--secondary', () => setStatus(r, 'rejected', li));
    if (r.status === 'approved') btn(tx.unpublish, 'abtn--secondary', () => setStatus(r, 'rejected', li));
    btn(tx.delete, 'abtn--danger', () => removeReview(r, li));
    return li;
  }

  async function setStatus(r: Review, status: Status, li: HTMLElement) {
    try {
      const rows = await sb.rest<Review[]>(`reviews?id=eq.${r.id}&select=id,status`, { method: 'PATCH', body: JSON.stringify({ status }), prefer: 'return=representation' });
      if (!rows.length) throw new ApiError(403, 'refusé');
      li.remove();
      offset = Math.max(0, offset - 1);
      toast(status === 'approved' ? tx.approved : tx.rejected);
      $('[data-rempty]').hidden = rlist.children.length > 0;
      refreshCounts();
    } catch (e) { fail(e); $$<HTMLButtonElement>('button', li).forEach((x) => (x.disabled = false)); }
  }

  async function removeReview(r: Review, li: HTMLElement) {
    if (!confirm(tx.confirmDelete)) { $$<HTMLButtonElement>('button', li).forEach((x) => (x.disabled = false)); return; }
    try {
      await sb.rest(`reviews?id=eq.${r.id}`, { method: 'DELETE' });
      if (r.photo_path) await sb.remove(cfg.bucket, [r.photo_path]).catch(() => {});
      li.remove();
      offset = Math.max(0, offset - 1);
      toast(tx.deleted);
      $('[data-rempty]').hidden = rlist.children.length > 0;
      refreshCounts();
    } catch (e) { fail(e); $$<HTMLButtonElement>('button', li).forEach((x) => (x.disabled = false)); }
  }

  /* =====================================================================
     Carte
     ===================================================================== */
  let products: Prod[] = [];
  const plist = $('[data-plist]');
  const pubState = $('[data-pub-state]');
  const setDirty = (on: boolean) => {
    if (on) localStorage.setItem(DIRTY, '1'); else localStorage.removeItem(DIRTY);
    pubState.textContent = on ? tx.unpublished : '';
  };

  /* — Galerie de la carte : photos sans nom, dans product-photos/galerie/, en 3 largeurs — */
  const glist = $('[data-glist]');
  const gstate = $('[data-gstate]');
  let gallery: string[] = [];
  const stamp = () => Date.now().toString(36);

  async function loadGallery() {
    try {
      gallery = galleryBases((await sb.list(PHOTO_BUCKET, GALLERY_PREFIX)).map((f) => f.name));
      renderGallery();
    } catch (e) { fail(e); }
  }

  function renderGallery() {
    glist.textContent = '';
    gallery.forEach((base, i) => {
      const li = document.createElement('li');
      li.className = 'gal__item';
      const img = document.createElement('img');
      img.src = productSrc(sb.publicUrl(PHOTO_BUCKET, GALLERY_PREFIX + base), 480);
      img.alt = fill(tx.galleryAlt, { n: i + 1 });
      img.loading = 'lazy';
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'adm__icon adm__icon--danger';
      del.setAttribute('aria-label', `${tx.galleryRemove} (${i + 1})`);
      del.title = tx.galleryRemove;
      del.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      del.addEventListener('click', async () => {
        if (!confirm(tx.galleryConfirm)) return;
        try {
          await sb.remove(PHOTO_BUCKET, PRODUCT_WIDTHS.map((w) => `${GALLERY_PREFIX}${base}-${w}.webp`));
          gallery = gallery.filter((b) => b !== base);
          renderGallery();
          setDirty(true);
          toast(tx.galleryRemoved);
        } catch (ex) { fail(ex); }
      });
      li.append(img, del);
      glist.append(li);
    });
    $('[data-gempty]').hidden = gallery.length > 0;
  }

  $<HTMLInputElement>('[data-gfile]').addEventListener('change', async (e) => {
    const input = e.currentTarget as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) return;
    input.disabled = true;
    try {
      for (const [i, file] of files.entries()) {
        gstate.textContent = fill(tx.galleryUploading, { n: i + 1, total: files.length });
        const base = stamp();
        for (const w of PRODUCT_WIDTHS) await sb.upload(PHOTO_BUCKET, `${GALLERY_PREFIX}${base}-${w}.webp`, await resizeToWidth(file, w));
        gallery.push(base);
        renderGallery();
        await new Promise((r) => setTimeout(r, 5)); // noms distincts et ordonnés
      }
      gstate.textContent = '';
      setDirty(true);
      toast(tx.galleryAdded);
    } catch (ex) { gstate.textContent = ''; fail(ex); } finally { input.disabled = false; }
  });

  async function loadProducts() {
    try {
      products = await sb.rest<Prod[]>('products?select=*&order=sort_order.asc');
      renderProducts();
      setDirty(localStorage.getItem(DIRTY) === '1');
    } catch (e) { fail(e); }
  }

  const renderProducts = () => {
    plist.textContent = '';
    products.forEach((p, i) => plist.append(productEl(p, i)));
    // Propose les rubriques déjà utilisées (saisie libre).
    const cats = [...new Set(products.map((p) => parseBadge(p.badge).category).filter(Boolean))];
    $('[data-cat-list]').replaceChildren(...cats.map((c) => Object.assign(document.createElement('option'), { value: c })));
  };

  const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'creation';
  const uniqueId = (base: string) => { let id = base, n = 2; while (products.some((p) => p.id === id && !p._new)) id = `${base}-${n++}`; return id; };
  const photoPaths = (image: string) => {
    const marker = `/object/public/${PHOTO_BUCKET}/`;
    const i = image.indexOf(marker);
    return i < 0 ? [] : PRODUCT_WIDTHS.map((w) => `${image.slice(i + marker.length)}-${w}.webp`);
  };

  const openIds = new Set<string>();
  function productEl(p: Prod, index: number) {
    const li = ($<HTMLTemplateElement>('[data-tpl-product]').content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    const f = $<HTMLFormElement>('form', li);
    const field = <T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(n: string) => f.elements.namedItem(n) as T;
    field<HTMLInputElement>('name').value = p.name;
    field<HTMLInputElement>('price').value = String(p.price);
    field<HTMLInputElement>('pieces').value = String(p.pieces);
    field<HTMLInputElement>('available').checked = p.available;
    const compo = field<HTMLTextAreaElement>('description');
    compo.value = p.description;
    const count = () => ($('[data-p-count]', li).textContent = `${compo.value.length} / ${compo.maxLength}`);
    compo.addEventListener('input', count);
    count();
    // État : épuisé / en vedette, stockés dans la colonne badge (voir lib/products.ts)
    const st = parseBadge(p.badge);
    ($<HTMLInputElement>(`input[name=stock][value=${st.soldOut ? 'out' : 'in'}]`, li)).checked = true;
    field<HTMLInputElement>('featured').checked = st.featured;
    field<HTMLInputElement>('category').value = st.category;
    const soldOut = () => $<HTMLInputElement>('input[name=stock][value=out]', li).checked;
    field<HTMLInputElement>('image_alt').value = p.image_alt;
    const focal = field<HTMLInputElement>('focal_point');
    focal.value = p.focal_point || '50% 50%';

    // Menu déroulant : une ligne résumée (nom, prix, pièces), la fiche s'ouvre au clic.
    const det = $<HTMLDetailsElement>('[data-p-det]', li);
    det.open = openIds.has(p.id || '_new') || !!p._new;
    det.addEventListener('toggle', () => { const k = p.id || '_new'; if (det.open) openIds.add(k); else openIds.delete(k); });
    const paintSum = () => {
      const n = field<HTMLInputElement>('name').value.trim();
      $('[data-p-sum-name]', li).textContent = n || tx.newProduct;
      const price = field<HTMLInputElement>('price').value, pieces = field<HTMLInputElement>('pieces').value;
      $('[data-p-sum-meta]', li).textContent = [pieces && `${pieces} ${tx.piecesShort ?? 'pièces'}`, price && price !== '0' && `${price} DH`].filter(Boolean).join(' · ');
      $('[data-p-sum-off]', li).hidden = field<HTMLInputElement>('available').checked;
      $('[data-p-sum-out]', li).hidden = !soldOut();
      $('[data-p-sum-feat]', li).hidden = !field<HTMLInputElement>('featured').checked;
    };
    f.addEventListener('input', paintSum);
    f.addEventListener('change', paintSum);
    paintSum();
    li.toggleAttribute('data-off', !p.available);
    field<HTMLInputElement>('available').addEventListener('change', (e) => li.toggleAttribute('data-off', !(e.target as HTMLInputElement).checked));

    const state = $('[data-p-state]', li);

    // Enregistrer
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = field<HTMLInputElement>('name').value.trim();
      const price = Number(field<HTMLInputElement>('price').value);
      const pieces = Number(field<HTMLInputElement>('pieces').value);
      if (name.length < 2 || !Number.isInteger(price) || price < 1 || !Number.isInteger(pieces) || pieces < 1) { state.textContent = tx.invalid; return; }
      const data = {
        name, price, pieces,
        available: field<HTMLInputElement>('available').checked,
        description: field<HTMLTextAreaElement>('description').value.trim(),
        badge: makeBadge({ soldOut: soldOut(), featured: field<HTMLInputElement>('featured').checked, category: field<HTMLInputElement>('category').value }),
        image_alt: field<HTMLInputElement>('image_alt').value.trim(),
        focal_point: focal.value,
      };
      const save = $<HTMLButtonElement>('[data-p-save]', li);
      save.disabled = true;
      state.textContent = tx.saving;
      try {
        let row: Prod[];
        if (p._new) {
          const id = uniqueId(slug(name));
          row = await sb.rest<Prod[]>('products', { method: 'POST', body: JSON.stringify({ id, ...data, sort_order: p.sort_order }), prefer: 'return=representation' });
        } else {
          row = await sb.rest<Prod[]>(`products?id=eq.${encodeURIComponent(p.id)}`, { method: 'PATCH', body: JSON.stringify(data), prefer: 'return=representation' });
        }
        if (!row.length) throw new ApiError(403, 'refusé');
        Object.assign(p, row[0], { _new: false });
        state.textContent = tx.saved;
        setDirty(true);
      } catch (ex) { state.textContent = ''; fail(ex); } finally { save.disabled = false; }
    });

    // Ordre
    const move = async (d: number) => {
      const j = index + d;
      const other = products[j];
      if (!other || p._new || other._new) return;
      try {
        await Promise.all([
          sb.rest(`products?id=eq.${encodeURIComponent(p.id)}`, { method: 'PATCH', body: JSON.stringify({ sort_order: other.sort_order }), prefer: 'return=minimal' }),
          sb.rest(`products?id=eq.${encodeURIComponent(other.id)}`, { method: 'PATCH', body: JSON.stringify({ sort_order: p.sort_order }), prefer: 'return=minimal' }),
        ]);
        [p.sort_order, other.sort_order] = [other.sort_order, p.sort_order];
        products.sort((a, b) => a.sort_order - b.sort_order);
        renderProducts();
        $<HTMLButtonElement>(d < 0 ? '[data-p-up]' : '[data-p-down]', plist.children[j] as HTMLElement)?.focus();
        setDirty(true);
      } catch (ex) { fail(ex); }
    };
    const up = $<HTMLButtonElement>('[data-p-up]', li), down = $<HTMLButtonElement>('[data-p-down]', li);
    up.disabled = index === 0;
    down.disabled = index === products.length - 1;
    up.addEventListener('click', () => move(-1));
    down.addEventListener('click', () => move(1));

    // Supprimer
    $('[data-p-delete]', li).addEventListener('click', async () => {
      if (!confirm(fill(tx.confirmDeleteProduct, { name: p.name || tx.newProduct }))) return;
      try {
        if (!p._new) {
          await sb.rest(`products?id=eq.${encodeURIComponent(p.id)}`, { method: 'DELETE' });
          await sb.remove(PHOTO_BUCKET, photoPaths(p.image)).catch(() => {});
          setDirty(true);
        }
        products = products.filter((x) => x !== p);
        renderProducts();
        toast(tx.productDeleted);
      } catch (ex) { fail(ex); }
    });
    return li;
  }

  $('[data-padd]').addEventListener('click', () => {
    const next = Math.max(0, ...products.map((p) => p.sort_order)) + 1;
    products.push({ id: '', name: '', pieces: 6, price: 0, currency: 'DH', description: '', image: '', image_alt: '', focal_point: '50% 50%', badge: '', available: true, sort_order: next, _new: true });
    renderProducts();
    const last = plist.lastElementChild as HTMLElement;
    $<HTMLDetailsElement>('[data-p-det]', last).open = true;
    $<HTMLInputElement>('input[name=name]', last).focus();
  });

  // Publier : relance le build Netlify (fonction serveur qui vérifie que l'appelant est admin)
  $<HTMLButtonElement>('[data-publish]').addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    pubState.textContent = tx.publishing;
    try {
      const res = await fetch('/.netlify/functions/publish-site', { method: 'POST', headers: { Authorization: `Bearer ${await sb.token()}` } });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { localStorage.removeItem(DIRTY); pubState.textContent = tx.published; }
      else {
        const msg: Record<string, string> = { no_build_hook: tx.publishNoHook, not_configured: tx.publishNoKey, auth: tx.publishAuth, forbidden: tx.publishAuth, hook: tx.publishHookFailed };
        pubState.textContent = msg[data.error] ?? tx.publishFailed;
      }
    } catch { pubState.textContent = tx.publishFailed; } finally { btn.disabled = false; }
  });

  /* =====================================================================
     Demander un avis
     ===================================================================== */
  function initShare() {
    $$<HTMLButtonElement>('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
      const text = $(b.dataset.copy === 'url' ? '[data-share-url]' : '[data-share-msg]').textContent ?? '';
      try { await navigator.clipboard.writeText(text.trim()); toast(tx.copied); } catch { /* presse-papiers indisponible */ }
    }));
  }

  /* — Démarrage — */
  if (hashType === 'recovery' || hashType === 'invite') show('newpw');
  else if (sb.session) await enter();
  else show('login');
}
