/**
 * Ma commande (sans paiement, sans compte) : quantités par création, total en DH,
 * message WhatsApp rédigé automatiquement. État gardé pour la session (sessionStorage).
 * Les gabarits de texte viennent de fr.json via data-tpl (aucun texte en dur ici).
 *
 * Interfaces pilotées :
 * - tiroir « Ma commande » ([data-ticket], src/components/CartDrawer.astro) : lignes, retrait, total, envoi ;
 * - cartes de la carte : « Ajouter à ma commande » qui devient − n + ;
 * - en-tête : bouton « Ma commande » avec compteur ; mobile : le bouton flottant devient « Ma commande · total » ;
 * - récapitulatif sous la carte et bouton de la section Commander.
 * Règles inchangées : quantités 0 à 20, total = Σ quantité × prix, message = gabarit messageCart.
 * L'envoi n'est possible qu'avec au moins une création ; aucune confirmation n'est affichée à la place de WITISUSHI.
 */
import { track } from '../lib/analytics';

interface Item { id: string; name: string; pieces: number; price: number }
interface Tpl {
  head: string; line: string; general: string; added: string; floating: string; cta: string;
  updated: string; removed: string; needItems: string; opening: string; openAria: string;
}

const KEY = 'wt-cart';
const fill = (s: string, v: Record<string, string | number>) =>
  Object.entries(v).reduce((a, [k, x]) => a.replaceAll(`{${k}}`, String(x)), s);
const fmt = (n: number) => n.toLocaleString('fr-FR');
const toast = (msg: string) => dispatchEvent(new CustomEvent('toast', { detail: msg }));

export function initCart() {
  const ticket = document.querySelector<HTMLElement>('[data-ticket]');
  if (!ticket) return;
  const items: Item[] = JSON.parse(ticket.dataset.products || '[]');
  const tpl: Tpl = JSON.parse(ticket.dataset.tpl || '{}');
  const phone = ticket.dataset.phone!;
  const byId = new Map(items.map((i) => [i.id, i]));
  let qty: Record<string, number> = {};
  try { qty = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { /* stockage indisponible */ }
  for (const k of Object.keys(qty)) if (!byId.has(k)) delete qty[k]; // création retirée de la carte entre-temps

  const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
  const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
  const drawer = ticket.closest('dialog');
  const scope: ParentNode = drawer ?? ticket; // le pied épinglé (total + envoi) est hors du corps du tiroir
  const send = $<HTMLAnchorElement>('[data-cart-send]', scope)!;
  const pinned = $('[data-cart-pinned]', scope);
  const floating = $<HTMLAnchorElement>('[data-floating-wa]');
  const floatingLabel = floating ? $('.fwa__label', floating) : null;
  const floatingHref = floating?.href ?? '';
  const status = $('[data-cart-status]', ticket);
  const summaries = $$<HTMLAnchorElement>('[data-cart-summary]');
  const sumTpl = summaries[0] ? JSON.parse(summaries[0].dataset.tpl || '{}') : null;

  // Amélioration progressive : boutons « Ajouter », accès à « Ma commande » et récapitulatif n'existent qu'avec JS.
  $$('[data-cart-ui], [data-cart-hint], [data-cart-open]').forEach((b) => (b.hidden = false));

  const total = () => items.reduce((s, i) => s + (qty[i.id] || 0) * i.price, 0);
  const count = () => items.reduce((s, i) => s + (qty[i.id] || 0), 0);
  const message = () => {
    const lines = items.filter((i) => qty[i.id] > 0)
      .map((i) => fill(tpl.line, { qty: qty[i.id], name: i.name, pieces: i.pieces }));
    if (!lines.length) return tpl.general;
    return fill(tpl.head, { lines: lines.join('\n'), total: fmt(total()) });
  };

  const render = () => {
    const n = count();
    const link = `https://wa.me/${phone}?text=${encodeURIComponent(message())}`;
    for (const i of items) {
      const q = qty[i.id] || 0;
      $$(`[data-qty="${i.id}"]`, ticket).forEach((o) => (o.textContent = String(q)));
      const row = $(`[data-row="${i.id}"]`, ticket);
      if (row) row.hidden = q === 0;
      const lt = $(`[data-line-total="${i.id}"]`, ticket);
      if (lt) lt.textContent = fmt(q * i.price);
      $$(`[data-cart-count="${i.id}"]`).forEach((b) => (b.textContent = String(q)));
      $$(`[data-cart-ui="${i.id}"]`).forEach((b) => b.toggleAttribute('data-active', q > 0));
      // Index de la carte : quantité choisie à côté du prix.
      $$(`[data-cart-index-qty="${i.id}"]`).forEach((b) => { b.hidden = q === 0; b.textContent = `× ${q}`; });
    }
    // Tiroir : vide / rempli, total, message, envoi possible seulement avec au moins une création.
    $('[data-cart-empty]', ticket)!.hidden = n > 0;
    $('[data-cart-foot]', ticket)!.hidden = n === 0;
    $('[data-cart-subtotal]', ticket)!.textContent = fmt(total());
    $('[data-cart-total]', scope)!.textContent = fmt(total());
    if (pinned) pinned.hidden = n === 0;
    $('[data-cart-preview]', ticket)!.textContent = message();
    if (n > 0) { send.href = link; send.removeAttribute('aria-disabled'); }
    else { send.href = '#ma-commande'; send.setAttribute('aria-disabled', 'true'); } // pas de lien WhatsApp sans création

    // Accès à « Ma commande » : compteur dans l'en-tête et sur les boutons dédiés.
    $$('[data-cart-badge]').forEach((b) => { b.textContent = String(n); b.hidden = n === 0; });
    $$('[data-cart-open]').forEach((b) => b.setAttribute('aria-label', fill(tpl.openAria, { n })));
    $$('[data-cart-when-full]').forEach((b) => (b.hidden = n === 0));

    if (sumTpl) {
      const kinds = items.filter((i) => qty[i.id] > 0).length;
      const label = kinds === 1 ? sumTpl.one : fill(sumTpl.many, { n: kinds });
      summaries.forEach((summary) => {
        summary.hidden = kinds === 0;
        $('[data-cart-summary-text]', summary)!.textContent = fill(sumTpl.text, { count: label, total: fmt(total()) });
      });
    }
    // Mobile : le bouton flottant ouvre « Ma commande » dès qu'elle contient quelque chose.
    if (floating) {
      if (n > 0) {
        floating.setAttribute('data-open-drawer', 'cart-drawer');
        floating.href = '#ma-commande';
        floating.removeAttribute('target');
        floating.dataset.product = 'cart';
        floating.toggleAttribute('data-cart', true);
        if (floatingLabel) floatingLabel.textContent = fill(tpl.floating, { total: fmt(total()) });
      } else {
        floating.removeAttribute('data-open-drawer');
        floating.href = floatingHref;
        floating.target = '_blank';
        floating.dataset.product = 'general';
        floating.removeAttribute('data-cart');
        if (floatingLabel) floatingLabel.textContent = tpl.cta;
      }
    }
    try { sessionStorage.setItem(KEY, JSON.stringify(qty)); } catch { /* ignore */ }
  };

  const change = (id: string, delta: number) => {
    if (!byId.has(id)) return;
    qty[id] = Math.max(0, Math.min(20, (qty[id] || 0) + delta));
    if (!qty[id]) delete qty[id];
    render();
  };
  const announce = (id: string) => {
    if (status) status.textContent = fill(tpl.updated, { name: byId.get(id)!.name, qty: qty[id] || 0, total: fmt(total()) });
  };

  // — Tiroir : − / + / Retirer —
  ticket.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-qty-minus],[data-qty-plus],[data-qty-remove]');
    if (!b) return;
    const id = (b.dataset.qtyPlus || b.dataset.qtyMinus || b.dataset.qtyRemove)!;
    const name = byId.get(id)?.name ?? '';
    const before = qty[id] || 0;
    if (b.dataset.qtyRemove) change(id, -before);
    else change(id, b.dataset.qtyPlus ? 1 : -1);
    if (!qty[id]) {
      // La ligne disparaît : le focus va à la ligne suivante, sinon au bouton « Voir la carte ».
      const next = $<HTMLElement>('[data-row]:not([hidden]) [data-qty-plus]', ticket) ?? $<HTMLElement>('[data-cart-browse]', ticket);
      next?.focus();
      if (status) status.textContent = fill(tpl.removed, { name });
    } else announce(id);
  });

  // — Envoi : uniquement avec au moins une création ; on dit ce qui se passe, sans fausse confirmation —
  send.addEventListener('click', (e) => {
    if (!count()) { e.preventDefault(); if (status) status.textContent = tpl.needItems; toast(tpl.needItems); return; }
    toast(tpl.opening);
  });

  // — « Voir la carte » depuis le tiroir vide : on ferme puis on va à la carte —
  $('[data-cart-browse]', ticket)?.addEventListener('click', (e) => {
    e.preventDefault();
    $<HTMLButtonElement>('[data-close-drawer]', drawer ?? document)?.click();
    setTimeout(() => {
      const target = document.getElementById('carte');
      target?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#carte');
    }, 380);
  });

  // — Carte : « Ajouter à ma commande » (0 → 1), puis sélecteur − n +. Le focus suit le contrôle visible. —
  const bump = (id: string) => {
    $$(`[data-cart-count="${id}"]`).forEach((out) => {
      out.removeAttribute('data-bump'); void out.offsetWidth; out.setAttribute('data-bump', '');
    });
    $$('[data-cart-badge]').forEach((b) => { b.removeAttribute('data-bump'); void b.offsetWidth; b.setAttribute('data-bump', ''); });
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
    if (first) toast(fill(tpl.added, { name: byId.get(id)!.name }));
    track('cart_add', { product: id });
  });

  render();
}
