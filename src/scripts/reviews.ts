/**
 * Avis : lecture des avis APPROUVÉS depuis Supabase (RLS : anon ne voit que status='approved'),
 * tri récents d'abord, pagination par 6, note moyenne, lightbox photo. Exemples visibles seulement avec ?demo=1.
 * Les textes sont insérés via textContent (aucune injection HTML possible).
 */
const PAGE = 6;
type Row = { id: string; created_at: string; rating: number; display_name: string; product_id: string | null; comment: string; photo_path: string | null };

export async function initReviews(section: HTMLElement) {
  const q = <T extends Element = HTMLElement>(s: string) => section.querySelector<T>(s);
  const list = q('[data-list]')!;
  const status = q('[data-reviews-status]');
  const i18n = JSON.parse(section.dataset.i18n || '{}') as Record<string, string>;
  const products = new Map<string, string>(JSON.parse(section.dataset.products || '[]'));

  initLightbox(section);
  if (/[?&]demo=1/.test(location.search)) q('[data-demo]')?.removeAttribute('hidden');

  const more = q<HTMLButtonElement>('[data-more]');
  more?.addEventListener('click', () => {
    const hidden = Array.from(list.querySelectorAll<HTMLElement>(':scope > li[hidden]')).slice(0, PAGE);
    hidden.forEach((li) => li.removeAttribute('hidden'));
    reveal(hidden);
    if (!list.querySelector(':scope > li[hidden]')) more.hidden = true;
    hidden[0]?.querySelector<HTMLElement>('[data-name]')?.setAttribute('tabindex', '-1');
    hidden[0]?.querySelector<HTMLElement>('[data-name]')?.focus();
    dispatchEvent(new Event('reviews:rendered'));
  });

  if (section.dataset.backend !== 'supabase') return;
  const url = section.dataset.sbUrl!, key = section.dataset.sbKey!, bucket = section.dataset.bucket!;
  try {
    const res = await fetch(`${url}/rest/v1/reviews?select=id,created_at,rating,display_name,product_id,comment,photo_path&status=eq.approved&order=created_at.desc&limit=500`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as Row[];
    if (!rows.length) return; // état vide déjà rendu côté serveur
    const tpl = q<HTMLTemplateElement>('[data-card-template]')!;
    list.replaceChildren(...rows.map((r, i) => {
      const li = document.createElement('li');
      if (i >= PAGE) li.hidden = true;
      li.append(fillCard(tpl, r, products, i18n, r.photo_path ? `${url}/storage/v1/object/public/${bucket}/${r.photo_path}` : ''));
      return li;
    }));
    const avg = rows.reduce((s, r) => s + r.rating, 0) / rows.length;
    const fmt = avg.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    q('[data-avg]')!.textContent = fmt;
    setStars(q('[data-avg-stars]')!, avg);
    q('[data-review-count]')!.textContent = rows.length === 1 ? i18n.countOne : i18n.count.replace('{n}', String(rows.length));
    q('[data-summary]')?.removeAttribute('hidden');
    q('[data-actions]')?.removeAttribute('hidden');
    q('[data-empty]')?.setAttribute('hidden', '');
    if (more) more.hidden = rows.length <= PAGE;
    reveal(Array.from(list.querySelectorAll<HTMLElement>(':scope > li:not([hidden])')));
    dispatchEvent(new Event('reviews:rendered'));
  } catch (err) {
    console.warn('[avis]', err);
    if (status && !list.children.length) status.textContent = ''; // l'état vide reste affiché, sans alarmer
  }
}

function fillCard(tpl: HTMLTemplateElement, r: Row, products: Map<string, string>, i18n: Record<string, string>, photo: string) {
  const node = tpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
  const set = (sel: string, text: string) => { const el = node.querySelector<HTMLElement>(sel); if (el) el.textContent = text; };
  set('[data-name]', r.display_name);
  set('[data-date]', relative(r.created_at));
  set('[data-comment]', r.comment);
  const pName = r.product_id ? products.get(r.product_id) : '';
  const p = node.querySelector<HTMLElement>('[data-product]');
  if (p) { p.hidden = !pName; p.textContent = pName ? i18n.ordered.replace('{name}', pName) : ''; }
  setStars(node.querySelector('[data-rating-slot]')!, r.rating);
  const avatar = node.querySelector<HTMLElement>('[data-avatar]')!;
  const initials = r.display_name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  avatar.replaceChildren();
  if (photo) {
    const img = new Image(48, 48); img.src = photo; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; avatar.append(img);
    const btn = node.querySelector<HTMLButtonElement>('[data-photo]')!;
    btn.hidden = false; btn.dataset.src = photo;
    const big = new Image(320, 320); big.src = photo; big.alt = ''; big.loading = 'lazy'; big.decoding = 'async';
    btn.prepend(big);
    const lbl = btn.querySelector('[data-photo-label]'); if (lbl) lbl.textContent = i18n.photoOf.replace('{name}', r.display_name);
  } else {
    const s = document.createElement('span'); s.textContent = initials; avatar.append(s);
  }
  return node;
}

function setStars(root: Element, value: number) {
  const wrap = root.querySelector<HTMLElement>('[data-stars]');
  if (!wrap) return;
  wrap.setAttribute('aria-label', `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} étoiles sur 5`);
  wrap.querySelectorAll<HTMLElement>('.stars__s').forEach((s, i) => s.style.setProperty('--fill', `${Math.max(0, Math.min(1, value - i)) * 100}%`));
}

function relative(iso: string) {
  const rtf = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
  const days = Math.round((new Date(iso).getTime() - Date.now()) / 86400000);
  if (Math.abs(days) < 30) return rtf.format(days, 'day');
  if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), 'month');
  return rtf.format(Math.round(days / 365), 'year');
}

function reveal(els: HTMLElement[]) {
  const targets = els.flatMap((li) => Array.from(li.querySelectorAll<HTMLElement>('[data-stars]')));
  dispatchEvent(new CustomEvent('reveal:observe', { detail: targets }));
}

function initLightbox(section: HTMLElement) {
  const dlg = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  if (!dlg) return;
  const img = dlg.querySelector<HTMLImageElement>('[data-lightbox-img]')!;
  section.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-photo]');
    if (!btn?.dataset.src) return;
    img.src = btn.dataset.src;
    img.alt = btn.querySelector('[data-photo-label]')?.textContent ?? '';
    dlg.showModal();
  });
  dlg.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
