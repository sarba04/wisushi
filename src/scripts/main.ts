/**
 * JS initial (léger) : en-tête, progression, navigation active, menu mobile, révélations,
 * bouton flottant, tiroir d'avis, mesure. Le moteur de motion (GSAP + Lenis) est importé
 * dynamiquement après le premier rendu, et jamais en mouvement réduit.
 */
import { initTracking, track } from '../lib/analytics';

declare global { interface Window { __wtReady?: boolean } }

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function boot() {
  window.__wtReady = true;
  initIntro();
  initReveals();
  initHeader();
  initActiveNav();
  initMobileMenu();
  initFloating();
  initDrawers();
  initReviewsLazy();
  initToast();
  initTracking();
  if (document.querySelector('[data-ticket]')) import('./cart').then((m) => m.initCart());
  initHeroVideo();
  initLazyVideos();
  if (document.documentElement.classList.contains('draft-mode')) $('[data-draft-banner]')?.removeAttribute('hidden');
  const avisForm = $<HTMLFormElement>('#review-form-page');
  if (avisForm) import('./review-form').then((m) => m.initReviewForm(avisForm));
  loadMotion();
}

/* — Hero : la vidéo produit n'est chargée qu'après le load, jamais en mouvement réduit ni en économie de données — */
function initHeroVideo() {
  const v = $<HTMLVideoElement>('[data-hero-video]');
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!v || reduceMotion() || conn?.saveData) return;
  const start = () => {
    for (const [type, src] of [['video/webm', v.dataset.srcWebm], ['video/mp4', v.dataset.srcMp4]] as const) {
      if (!src) continue;
      const s = document.createElement('source'); s.type = type; s.src = src; v.append(s);
    }
    v.addEventListener('playing', () => v.toggleAttribute('data-playing', true), { once: true });
    v.load();
    v.play().catch(() => { /* lecture auto refusée : l'image reste affichée */ });
  };
  if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300), { once: true });
}

/* — Vidéos secondaires : chargées et lues seulement quand elles sont visibles, en pause sinon — */
function initLazyVideos() {
  const vids = $$<HTMLVideoElement>('[data-lazy-video]');
  if (!vids.length || reduceMotion() || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) {
        if (!v.dataset.loaded) {
          v.dataset.loaded = '1';
          for (const [type, src] of [['video/webm', v.dataset.srcWebm], ['video/mp4', v.dataset.srcMp4]] as const) {
            if (!src) continue;
            const s = document.createElement('source'); s.type = type; s.src = src; v.append(s);
          }
          v.load();
        }
        v.play().catch(() => { /* poster affiché */ });
      } else if (v.dataset.loaded) v.pause();
    }
  }, { rootMargin: '200px 0px' });
  vids.forEach((v) => io.observe(v));
}

/* — Intro : « Passer » (clic ou Échap) — */
function initIntro() {
  const h = document.documentElement;
  if (!h.classList.contains('has-intro')) return;
  const done = () => h.classList.add('intro-done');
  $('[data-skip-intro]')?.addEventListener('click', done);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') done(); }, { once: true });
}

/* — Révélations à l'entrée dans le viewport (une fois) — */
function initReveals() {
  const els = $$('[data-reveal], [data-reveal-rule], .pc, .pillar, [data-stars], .ct__row, .gl__item');
  if (!('IntersectionObserver' in window)) return els.forEach((el) => (el.dataset.in = 'true'));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.in = 'true'; io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  els.forEach((el) => { if (el.dataset.in !== 'true') { el.dataset.in = 'false'; io.observe(el); } });
  // Les nouveaux éléments (avis chargés) s'enregistrent via cet événement.
  addEventListener('reveal:observe', ((e: CustomEvent<HTMLElement[]>) => e.detail.forEach((el) => { el.dataset.in = 'false'; io.observe(el); })) as EventListener);
}

/* — En-tête : masqué au scroll bas, visible au scroll haut, compact — */
function initHeader() {
  const header = $('[data-header]');
  let lastY = scrollY, ticking = false;
  const update = () => {
    const y = scrollY;
    if (header) {
      header.toggleAttribute('data-compact', y > 80);
      const menuOpen = document.body.hasAttribute('data-menu-open');
      if (!menuOpen && Math.abs(y - lastY) > 6) header.toggleAttribute('data-hidden', y > lastY && y > innerHeight * 0.6);
    }
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* — Lien actif (filet) selon la section visible. Calcul sur la mise en page (offsetTop), pas sur le rendu :
 *  les pages empilées translatent et collent les sections, ce qui tromperait un IntersectionObserver. — */
function initActiveNav() {
  const links = $$<HTMLAnchorElement>('[data-nav]');
  if (!links.length) return;
  const docTop = (el: HTMLElement) => { let y = 0; for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop; return y; };
  const ref = (el: HTMLElement) => (el.parentElement?.classList.contains('stack') && el === el.parentElement.firstElementChild ? el.parentElement : el);
  const items = links.map((l) => [l, document.getElementById(l.dataset.nav!)] as const).filter((x): x is readonly [HTMLAnchorElement, HTMLElement] => !!x[1]);
  let current: HTMLAnchorElement | null = null;
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = scrollY + innerHeight * 0.5;
    let found: HTMLAnchorElement | null = null;
    for (const [l, s] of items) { const top = docTop(ref(s)); if (top <= line && line < top + ref(s).offsetHeight) found = l; }
    if (!found || found === current) return;
    current?.removeAttribute('aria-current');
    found?.setAttribute('aria-current', 'true');
    current = found;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

/* — Menu mobile plein écran : piège de focus, Échap, retour du focus — */
function initMobileMenu() {
  const menu = $('[data-menu]');
  const openBtn = $<HTMLButtonElement>('[data-menu-open]');
  if (!menu || !openBtn) return;
  const focusables = () => $$<HTMLElement>('a[href], button:not([disabled])', menu);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const f = focusables(); const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const open = () => {
    menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
    document.body.setAttribute('data-menu-open', ''); document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey); focusables()[0]?.focus();
    window.dispatchEvent(new Event('scroll-lock'));
  };
  const close = (restore = true) => {
    menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false');
    document.body.removeAttribute('data-menu-open'); document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey); if (restore) openBtn.focus();
    window.dispatchEvent(new Event('scroll-unlock'));
  };
  openBtn.addEventListener('click', open);
  $('[data-menu-close]', menu)?.addEventListener('click', () => close());
  $$('[data-menu-link]', menu).forEach((a) => a.addEventListener('click', () => close(false)));
}

/* — WhatsApp flottant : après le Hero, caché au-dessus du footer, une pulsation — */
function initFloating() {
  const btn = $('[data-floating-wa]');
  const hero = $('[data-hero]');
  const footer = $('[data-footer]');
  if (!btn || !('IntersectionObserver' in window)) return;
  let pastHero = !hero, footerVisible = false, pulsed = false;
  const apply = () => {
    const show = pastHero && !footerVisible;
    btn.toggleAttribute('data-visible', show);
    if (show && !pulsed) { pulsed = true; btn.setAttribute('data-pulse', ''); }
  };
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; apply(); }).observe(hero ?? document.body);
  if (footer) new IntersectionObserver(([e]) => { footerVisible = e.isIntersecting; apply(); }).observe(footer);
}

/* — Tiroirs (dialog natif) — */
function initDrawers() {
  document.addEventListener('click', (e) => {
    const opener = (e.target as HTMLElement).closest<HTMLElement>('[data-open-drawer]');
    if (!opener) return;
    const dlg = document.getElementById(opener.dataset.openDrawer!) as HTMLDialogElement | null;
    if (!dlg) return;
    if (opener.tagName === 'A') e.preventDefault();
    dlg.showModal();
    window.dispatchEvent(new Event('scroll-lock'));
    requestAnimationFrame(() => dlg.setAttribute('data-visible', ''));
    const form = $<HTMLFormElement>('[data-review-form]', dlg);
    if (form) import('./review-form').then((m) => m.initReviewForm(form));
  });
  $$<HTMLDialogElement>('[data-drawer]').forEach((dlg) => {
    const close = () => {
      dlg.removeAttribute('data-visible');
      setTimeout(() => { dlg.close(); window.dispatchEvent(new Event('scroll-unlock')); }, reduceMotion() ? 0 : 350);
    };
    $('[data-close-drawer]', dlg)?.addEventListener('click', close);
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  });
}

/* — Avis : chargés quand la section approche  — */
function initReviewsLazy() {
  const section = $('[data-reviews]');
  if (!section) return;
  const load = () => import('./reviews').then((m) => m.initReviews(section));
  if (!('IntersectionObserver' in window)) return void load();
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '800px 0px' });
  io.observe(section);
}

/* — Toast — */
function initToast() {
  const el = $('[data-toast]');
  if (!el) return;
  let timer = 0;
  addEventListener('toast', ((e: CustomEvent<string>) => {
    el.textContent = e.detail; el.setAttribute('data-visible', '');
    clearTimeout(timer); timer = window.setTimeout(() => el.removeAttribute('data-visible'), 4500);
  }) as EventListener);
}

/* — Moteur de motion, après le premier rendu, jamais en mouvement réduit — */
function loadMotion() {
  if (reduceMotion()) return;
  const start = () => import('./motion/index').then((m) => m.initMotion()).catch((err) => console.warn('[motion]', err));
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 200));
  if (document.readyState === 'complete') idle(start);
  else addEventListener('load', () => idle(start), { once: true });
}

export { track };
