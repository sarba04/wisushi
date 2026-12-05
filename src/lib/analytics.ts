/**
 * Mesure d'audience sans cookie (Plausible). Événements :
 * whatsapp_click { product, placement }, review_open { placement }, review_submit { rating }.
 * Les éléments portant data-track="whatsapp_click" sont suivis automatiquement (voir initTracking).
 */
export type Placement = 'hero' | 'card' | 'steps' | 'floating' | 'footer' | 'header' | 'menu' | 'cart' | 'infos' | 'sheet';

export function track(event: string, props: Record<string, string> = {}) {
  try {
    window.plausible?.(event, { props });
  } catch {
    /* la mesure ne doit jamais casser le site */
  }
  if (new URLSearchParams(location.search).has('debug')) console.info('[track]', event, props);
}

export function initTracking() {
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-track]');
    if (!el) return;
    const props: Record<string, string> = {};
    if (el.dataset.product) props.product = el.dataset.product;
    if (el.dataset.placement) props.placement = el.dataset.placement;
    track(el.dataset.track!, props);
  });
}
