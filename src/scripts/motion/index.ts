/**
 * Moteur de motion (chargé dynamiquement, jamais en mouvement réduit).
 * Règles : uniquement transform / opacity / clip-path ; aucun scroll-jacking bloquant ; 60 fps visés.
 * Tokens partagés avec le CSS : src/lib/motion.ts.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ease, dur } from '../../lib/motion';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export function initMotion() {
  document.documentElement.classList.add('motion-ready');
  gsap.defaults({ ease: ease.out, duration: dur.reveal });
  const lenis = initLenis();
  stack();
  heroParallax();
  conceptWords();
  deck();
  brushes();
  ghosts();
  marqueeVelocity();
  craft();
  framesParallax();
  steps();
  reviewColumns();
  magnetic();
  anchors(lenis);
  addEventListener('reviews:rendered', () => { reviewColumns(); ScrollTrigger.refresh(); });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}

/* — Lenis : smooth scroll soyeux sur la molette, jamais sur le toucher (syncTouch: false) — */
function initLenis() {
  // prevent : Lenis ignore les zones qui défilent seules (tiroir d'avis, menu) — sinon il bloque la molette et le toucher.
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false,
    prevent: (node) => !!(node as Element).closest?.('dialog, [role="dialog"], [data-lenis-prevent]') });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  addEventListener('scroll-lock', () => lenis.stop());
  addEventListener('scroll-unlock', () => lenis.start());
  return lenis;
}

/** Position d'un élément dans le document, d'après la mise en page (ignore les transform des pages empilées). */
const docTop = (el: HTMLElement) => { let y = 0; for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop; return y; };

/* — Ancres : position calculée sur le conteneur .stack (une section collée mentirait sur sa position) — */
function anchors(lenis: Lenis) {
  const offset = () => ($('[data-header]')?.offsetHeight ?? 0) + 16;
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = a?.getAttribute('href')!.slice(1);
    if (!a || !id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const stacked = target.parentElement?.classList.contains('stack') && target === target.parentElement.firstElementChild;
    const ref = stacked ? target.parentElement! : target;
    const y = id === 'accueil' ? 0 : docTop(ref) - offset();
    lenis.scrollTo(Math.max(0, y), { duration: 1.3, easing: (x) => 1 - Math.pow(1 - x, 4) });
    history.replaceState(null, '', `#${id}`);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

/* — Pages empilées. 1) Hero → Carte : le Hero reste collé (sticky, borné par .stack) pendant que la carte le recouvre.
 *  2) Puis chaque section recouvre la précédente, sans sticky : la section du dessous est translatée vers le bas
 *     exactement de la distance défilée (elle paraît immobile), recule (scale) et s'assombrit, pendant que la
 *     suivante glisse par-dessus avec des coins arrondis. Uniquement transform / opacity ; la mise en page
 *     (ancres, liens actifs, lecteurs d'écran) n'est jamais modifiée. */
function stack() {
  const pairs = $$('.stack');
  if (!pairs.length) return;
  const set = () => pairs.forEach((p) => {
    const s = p.firstElementChild as HTMLElement;
    s.style.setProperty('--stick', `${Math.min(0, innerHeight - s.offsetHeight)}px`);
  });
  set();
  ScrollTrigger.addEventListener('refreshInit', set);
  document.documentElement.classList.add('stacking');
  const shadeOf = (el: HTMLElement) => {
    const shade = document.createElement('div');
    shade.className = 'stack-shade';
    shade.setAttribute('aria-hidden', 'true');
    el.append(shade);
    return shade;
  };
  pairs.forEach((p) => {
    const under = p.firstElementChild as HTMLElement;
    const over = under.nextElementSibling as HTMLElement | null;
    if (!over) return;
    const shade = shadeOf(under);
    gsap.timeline({ scrollTrigger: { trigger: over, start: 'top bottom', end: 'top top', scrub: true } })
      .fromTo(under, { scale: 1 }, { scale: 0.9, ease: 'none' }, 0)
      .fromTo(shade, { opacity: 0 }, { opacity: 0.65, ease: 'none' }, 0);
  });

  // Chaîne : la dernière section de la pile (la carte), puis les sections suivantes de <main>.
  const main = pairs[0].parentElement!;
  const chain = [...main.children].flatMap((el) =>
    el.classList.contains('stack') ? Array.from(el.querySelectorAll<HTMLElement>(':scope > section')).slice(-1) : el.matches('section.section') ? [el as HTMLElement] : []);
  // À partir de « Commander, simplement », les sections défilent normalement (choix du client).
  const stop = chain.findIndex((el) => el.id === 'commander');
  if (stop > 0) chain.length = stop;
  if (chain.length < 2) return;
  document.documentElement.classList.add('stacking-chain');
  main.classList.add('stack-chain');
  chain.forEach((el, i) => {
    el.style.zIndex = String(i + 1);
    if (i === 0) return;
    el.classList.add('stack-over');
    const under = chain[i - 1];
    const shade = shadeOf(under);
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } })
      .fromTo(under, { y: 0, scale: 1, transformOrigin: () => `50% ${Math.max(0, under.offsetHeight - innerHeight / 2)}px` },
        { y: () => innerHeight, scale: 0.92, ease: 'none', immediateRender: false }, 0)
      .fromTo(shade, { opacity: 0 }, { opacity: 0.6, ease: 'none', immediateRender: false }, 0);
  });
}

/* — Hero : au scroll, le média s'enfonce (scale + parallaxe ≤ 10 %), le texte s'éloigne et s'efface — */
function heroParallax() {
  const hero = $('[data-hero]');
  const media = $('[data-hero-figure]');
  const content = $('[data-hero-content]');
  if (!hero || !media) return;
  // Déclencheur = conteneur non collé (le hero est sticky pendant le recouvrement).
  const trigger = hero.parentElement?.classList.contains('stack') ? hero.parentElement : hero;
  const st = { trigger, start: 'top top', end: () => `+=${hero.offsetHeight}`, scrub: true };
  // Parallaxe douce DANS le cadre (≤ 10 %) : la page photo reste en place, l'image glisse derrière.
  const plate = $('[data-hero-plate]');
  if (plate) gsap.fromTo(plate, { yPercent: 0, scale: 1.03 }, { yPercent: 8, scale: 1.1, ease: 'none', scrollTrigger: st });
  if (content) gsap.to(content, { yPercent: -12, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: () => `+=${hero.offsetHeight * 0.7}` } });
  heroDepth(hero, plate);
}

/* — Hero : profondeur au pointeur (ordinateur, souris uniquement). Trois plans qui glissent à des vitesses différentes :
     la photo recule, le trait de pinceau flotte devant elle comme un calque, le détail matière avance.
     Le texte ne bouge jamais (lisibilité). Amplitude ≤ 12 px, dans la marge laissée par l'échelle 1.03 de la photo. — */
function heroDepth(hero: HTMLElement, plate: HTMLElement | null) {
  if (!plate || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches) return;
  const layer = (el: Element | null, amp: number) => el
    ? { x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }), amp }
    : null;
  const layers = [layer(plate, -10), layer($('[data-hero-trace]'), 8), layer($('.hero__matter-frame img'), 8)]
    .filter(Boolean) as { x: (v: number) => void; y: (v: number) => void; amp: number }[];
  const matter = $('.hero__matter-frame img');
  if (matter) gsap.set(matter, { scale: 1.08 });
  let raf = 0;
  hero.addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      layers.forEach((l) => { l.x(nx * l.amp); l.y(ny * l.amp * 0.6); });
    });
  });
  hero.addEventListener('pointerleave', () => layers.forEach((l) => { l.x(0); l.y(0); }));
}

/* — Concept : cartes empilées. La carte posée recule et s'assombrit quand la suivante arrive.
     Positions calculées depuis le conteneur (non collé) : une carte collée mentirait sur sa position. — */
function deck() {
  $$('[data-deck]').forEach((deckEl) => {
    const cards = $$('[data-pillar]', deckEl);
    const gap = () => parseFloat(getComputedStyle(deckEl).rowGap) || 0;
    const deckTop = () => deckEl.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(deckEl).paddingTop || '0');
    const natural = (k: number) => cards.slice(0, k).reduce((s, c) => s + c.offsetHeight + gap(), 0);
    const stickTop = (c: HTMLElement) => parseFloat(getComputedStyle(c).top) || 0;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const dim = $('[data-pillar-dim]', card);
      const st = { start: () => deckTop() + natural(i + 1) - innerHeight, end: () => deckTop() + natural(i + 1) - stickTop(next), scrub: true };
      gsap.timeline({ scrollTrigger: st })
        .fromTo(card, { scale: 1 }, { scale: 0.92, ease: 'none' }, 0)
        .fromTo(dim, { opacity: 0 }, { opacity: 0.45, ease: 'none' }, 0);
      // Le grand numéro de la carte suivante glisse pendant qu'elle monte.
      const num = $('[data-pillar-num]', next);
      if (num) gsap.fromTo(num, { yPercent: 18 }, { yPercent: 0, ease: 'none', scrollTrigger: st });
    });
  });
}

/* — Geste de pinceau : la courbe se dessine au scroll (stroke-dashoffset) — */
function brushes() {
  $$('[data-brush] path').forEach((path) => {
    gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: path.closest('svg')!, start: 'top 80%', end: 'bottom 50%', scrub: 0.6 } });
  });
}

/* — Chiffres géants en filigrane : dérive lente, à contre-courant du texte — */
function ghosts() {
  $$('[data-ghost]').forEach((el) => {
    gsap.fromTo(el, { yPercent: 25 }, { yPercent: -25, ease: 'none',
      scrollTrigger: { trigger: el.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* — Concept : les mots du manifeste s'encrent un à un au fil du scroll (opacité uniquement) — */
function conceptWords() {
  $$('[data-words]').forEach((p) => {
    const words = $$('.w', p);
    gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 } });
  });
}

/* — Marquee : vitesse et inclinaison modulées par la vélocité du scroll (sens inversé en remontant) — */
function marqueeVelocity() {
  const track = $('[data-marquee] .mq__track');
  const anim = track?.getAnimations()[0];
  if (!track || !anim) return;
  const groups = $$('.mq__group', track);
  const skew = gsap.quickTo(groups, 'skewX', { duration: 0.6, ease: ease.out });
  const state = { rate: 1 };
  const apply = () => { anim.playbackRate = state.rate; };
  ScrollTrigger.create({
    trigger: track, start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => {
      const v = self.getVelocity();
      const boost = gsap.utils.clamp(-5, 5, v / 300);
      skew(gsap.utils.clamp(-10, 10, -v / 250));
      gsap.to(state, { rate: (v < 0 ? -1 : 1) * (1 + Math.abs(boost)), duration: 0.2, overwrite: true, onUpdate: apply,
        onComplete: () => { skew(0); gsap.to(state, { rate: v < 0 ? -1 : 1, duration: 0.9, ease: ease.inOut, onUpdate: apply }); } });
    },
  });
}

/* — Savoir-faire : sceaux qui tournent au scroll, visuels à vitesses décalées — */
function craft() {
  $$('[data-seal]').forEach((el) => {
    gsap.fromTo(el, { rotate: -30 }, { rotate: 150, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  const visuals = $$('[data-craft-visuals] .craft__v');
  gsap.matchMedia().add('(min-width: 1024px)', () => {
    visuals.forEach((v, i) => gsap.fromTo(v, { yPercent: [8, -4, 10][i] ?? 0 }, { yPercent: [-8, 4, -10][i] ?? 0, ease: 'none',
      scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true } }));
  });
}

/* — Photos cadrées : l'image glisse lentement dans son cadre (le cadre, lui, ne bouge pas) — */
function framesParallax() {
  $$<HTMLImageElement>('.rv-frame img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none',
      scrollTrigger: { trigger: img.closest('.rv-frame')!, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* — Commander : ligne orange tracée au scroll, numéros qui comptent — */
function steps() {
  const line = $('[data-steps-line]');
  const list = $('[data-steps]');
  if (line && list) {
    gsap.fromTo(line, { '--p': 0 }, { '--p': 1, ease: 'none',
      scrollTrigger: { trigger: list, start: 'top 72%', end: 'bottom 55%', scrub: 0.5 } });
  }
  // Bloc orange : il grandit jusqu'à sa taille pendant qu'il entre (scrub, transform seul).
  const wrap = $('.cta-wrap');
  if (wrap) gsap.fromTo(wrap, { scale: 0.86 }, { scale: 1, ease: 'none',
    scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'top 35%', scrub: true } });
  $$('[data-count]').forEach((el) => {
    const n = Number(el.dataset.count);
    const o = { v: 0 };
    el.textContent = '00';
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(o, { v: n, duration: 0.8 + n * 0.15, ease: ease.out, snap: { v: 1 },
        onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(2, '0'); } }) });
  });
}

/* — Avis : colonnes à vitesses différentes (desktop) — */
let reviewsMm: gsap.MatchMedia | null = null;
function reviewColumns() {
  reviewsMm?.revert();
  reviewsMm = gsap.matchMedia();
  reviewsMm.add('(min-width: 1024px)', () => {
    $$('.rv__list').forEach((list) => {
      $$(':scope > li:not([hidden])', list).forEach((li, i) => {
        const speed = [0, -10, 6][i % 3];
        if (!speed) return;
        gsap.fromTo(li, { yPercent: -speed / 2 }, { yPercent: speed, ease: 'none',
          scrollTrigger: { trigger: list, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
  });
}

/* — Boutons magnétiques (pointeur fin uniquement) : le bouton suit légèrement le curseur, puis revient — */
function magnetic() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('.btn--lg, [data-magnetic]').forEach((el) => {
    el.setAttribute('data-magnetic', '');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 14}px`);
      el.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 10}px`);
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); });
  });
}
