/**
 * Bon de commande (sans paiement, sans compte) : quantités par création, total en DH,
 * message WhatsApp rédigé automatiquement. État gardé pour la session (sessionStorage).
 * Les gabarits de texte viennent de fr.json via data-tpl (aucun texte en dur ici).
 */
import { track } from '../lib/analytics';

interface Item { id: string; name: string; pieces: number; price: number }
interface Tpl { head: string; line: string; general: string; added: string; floating: string; cta: string }

const KEY = 'wt-cart';
const fill = (s: string, v: Record<string, string | number>) =>
  Object.entries(v).reduce((a, [k, x]) => a.replaceAll(`{${k}}`, String(x)), s);
const fmt = (n: number) => n.toLocaleString('fr-FR');

export function initCart() {
  const ticket = document.querySelector<HTMLElement>('[data-ticket]');
  if (!ticket) return;
  const items: Item[] = JSON.parse(ticket.dataset.products || '[]');
  const tpl: Tpl = JSON.parse(ticket.dataset.tpl || '{}');
  const phone = ticket.dataset.phone!;
  const byId = new Map(items.map((i) => [i.id, i]));
  let qty: Record<string, number> = {};
  try { qty = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { /* stockage indisponible */ }

  const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
  const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
  const send = $<HTMLAnchorElement>('[data-cart-send]', ticket)!;
  const floating = $<HTMLAnchorElement>('[data-floating-wa]');
  const floatingLabel = floating ? $('.fwa__label', floating) : null;
  const status = $('[data-cart-status]', ticket);

  // Amélioration progressive : le ticket et les boutons « + » n'apparaissent qu'avec JS.
  ticket.hidden = false;
  $('[data-cart-fallback]')?.setAttribute('hidden', '');
  $$('[data-cart-ui], [data-cart-hint]').forEach((b) => (b.hidden = false));
  const summary = $<HTMLAnchorElement>('[data-cart-summary]');
  const sumTpl = summary ? JSON.parse(summary.dataset.tpl || '{}') : null;

  const total = () => items.reduce((s, i) => s + (qty[i.id] || 0) * i.price, 0);
  const count = () => Object.values(qty).reduce((a, b) => a + b, 0);
  const message = () => {
    const lines = items.filter((i) => qty[i.id] > 0)
      .map((i) => fill(tpl.line, { qty: qty[i.id], name: i.name, pieces: i.pieces }));
    if (!lines.length) return tpl.general;
    return fill(tpl.head, { lines: lines.join('\n'), total: fmt(total()) });
  };

  const render = () => {
    const link = `https://wa.me/${phone}?text=${encodeURIComponent(message())}`;
    for (const i of items) {
      const q = qty[i.id] || 0;
      const out = $(`[data-qty="${i.id}"]`, ticket);
      if (out) out.textContent = String(q);
      $(`[data-row="${i.id}"]`, ticket)?.toggleAttribute('data-active', q > 0);
      const minus = $<HTMLButtonElement>(`[data-qty-minus="${i.id}"]`, ticket);
      if (minus) minus.disabled = q === 0;
      $$(`[data-cart-count="${i.id}"]`).forEach((b) => (b.textContent = String(q)));
      $$(`[data-cart-ui="${i.id}"]`).forEach((b) => b.toggleAttribute('data-active', q > 0));
    }
    if (summary && sumTpl) {
      const kinds = items.filter((i) => qty[i.id] > 0).length;
      summary.hidden = kinds === 0;
      const label = kinds === 1 ? sumTpl.one : fill(sumTpl.many, { n: kinds });
      $('[data-cart-summary-text]', summary)!.textContent = fill(sumTpl.text, { count: label, total: fmt(total()) });
    }
    $('[data-cart-total]', ticket)!.textContent = fmt(total());
    $('[data-cart-preview]', ticket)!.textContent = message();
    const product = count() ? 'cart' : 'general';
    send.href = link;
    send.dataset.product = product;
    if (floating) {
      floating.href = link;
      floating.dataset.product = product;
      if (floatingLabel) floatingLabel.textContent = count() ? fill(tpl.floating, { total: fmt(total()) }) : tpl.cta;
    }
    try { sessionStorage.setItem(KEY, JSON.stringify(qty)); } catch { /* ignore */ }
  };

  const change = (id: string, delta: number) => {
    if (!byId.has(id)) return;
    qty[id] = Math.max(0, Math.min(20, (qty[id] || 0) + delta));
    render();
  };

  ticket.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-qty-minus],[data-qty-plus]');
    if (!b) return;
    const id = (b.dataset.qtyPlus || b.dataset.qtyMinus)!;
    change(id, b.dataset.qtyPlus ? 1 : -1);
    if (status) status.textContent = `${byId.get(id)!.name} : ${qty[id] || 0} · ${fmt(total())} DH`;
  });

  // Carte : « Ajouter » (0 → 1), puis sélecteur − n + dans la ligne. Le focus suit le contrôle visible.
  const bump = (id: string) => {
    const out = $(`[data-cart-count="${id}"]`);
    if (!out) return;
    out.removeAttribute('data-bump'); void (out as HTMLElement).offsetWidth; out.setAttribute('data-bump', '');
  };
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-cart-add],[data-cart-inc],[data-cart-dec]');
    if (!b) return;
    const id = (b.dataset.cartAdd || b.dataset.cartInc || b.dataset.cartDec)!;
    const ui = b.closest('[data-cart-ui]') ?? document;
    if (b.dataset.cartDec) {
      change(id, -1);
      if (!qty[id]) $<HTMLButtonElement>('[data-cart-add]', ui)?.focus();
      else bump(id);
      return;
    }
    const first = !qty[id];
    change(id, 1);
    bump(id);
    if (b.dataset.cartAdd) $<HTMLButtonElement>('[data-cart-inc]', ui)?.focus();
    if (first) dispatchEvent(new CustomEvent('toast', { detail: fill(tpl.added, { name: byId.get(id)!.name }) }));
    track('cart_add', { product: id });
  });

  render();
}
