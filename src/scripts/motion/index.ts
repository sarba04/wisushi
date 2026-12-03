/**
 * Moteur de motion (chargé dynamiquement, jamais en mouvement réduit).
 * Règles : uniquement transform / opacity / clip-path ; aucun scroll-jacking bloquant ; 60 fps visés.
 * Tokens partagés avec le CSS : src/lib/motion.ts.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { ease, dur } from '../../lib/motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export function initMotion() {
  document.documentElement.classList.add('motion-ready');
  gsap.defaults({ ease: ease.out, duration: dur.reveal });
  const lenis = initLenis();
  heroParallax();
  ghostNumbers();
  conceptWords();
  brushStrokes();
  marqueeVelocity();
  signaturesHorizontal(lenis);
  craft();
  steps();
  reviewColumns();
  addEventListener('reviews:rendered', () => { reviewColumns(); ScrollTrigger.refresh(); });
  cursor();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}

/* — Lenis : smooth scroll léger, jamais sur le toucher (syncTouch: false) — */
function initLenis() {
  const header = () => $('[data-header]')?.offsetHeight ?? 0;
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, syncTouch: false, anchors: { offset: -header() - 16 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  addEventListener('scroll-lock', () => lenis.stop());
  addEventListener('scroll-unlock', () => lenis.start());
  return lenis;
}

/* — Hero : parallaxe douce de la photo (≤ 10 %) — */
function heroParallax() {
  const img = $('[data-parallax]');
  const hero = $('[data-hero]');
  if (!img || !hero) return;
  // L'entrée CSS (zoom) est terminée : on reprend la main sur la transformation.
  gsap.to(img, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
}

/* — Chiffres géants : dérive lente, profondeur sans ombre — */
function ghostNumbers() {
  $$('[data-ghost]').forEach((el) => {
    gsap.fromTo(el, { yPercent: -12 }, { yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* — Concept : les mots du manifeste « s'encrent » au fil du scroll (scrub) — */
function conceptWords() {
  const el = $('[data-scrub-words]');
  if (!el) return;
  const split = new SplitText(el, { type: 'words', wordsClass: 'word', aria: 'none' });
  gsap.fromTo(split.words, { opacity: 0.22 }, {
    opacity: 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true },
  });
}

/* — Geste de pinceau : se dessine au scroll — */
function brushStrokes() {
  $$<SVGSVGElement>('[data-brush]').forEach((svg) => {
    const path = svg.querySelector('path');
    if (!path) return;
    gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: svg.closest('section') ?? svg, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
  });
}

/* — Marquee : vitesse modulée par la vélocité du scroll (et sens inversé en remontant) — */
function marqueeVelocity() {
  const track = $('[data-marquee] .mq__track');
  const anim = track?.getAnimations()[0];
  if (!track || !anim) return;
  const state = { rate: 1 };
  const apply = () => { anim.playbackRate = state.rate; };
  ScrollTrigger.create({
    trigger: track, start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => {
      const v = self.getVelocity();
      const boost = gsap.utils.clamp(-5, 5, v / 300);
      gsap.to(state, { rate: (v < 0 ? -1 : 1) * (1 + Math.abs(boost)), duration: 0.2, overwrite: true, onUpdate: apply,
        onComplete: () => gsap.to(state, { rate: v < 0 ? -1 : 1, duration: 0.9, ease: ease.inOut, onUpdate: apply }) });
    },
  });
}

/* — Signatures : section épinglée, défilement horizontal (desktop uniquement) — */
function signaturesHorizontal(lenis: Lenis) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    const pin = $('[data-sig-pin]');
    const track = $('[data-sig-track]');
    const viewport = $('[data-sig-viewport]');
    const bar = $('[data-sig-bar]');
    if (!pin || !track || !viewport) return;
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth + 2 * parseFloat(getComputedStyle(viewport).paddingLeft));
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: pin, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleX(${self.progress})`; },
      },
    });
    // Clavier : une carte focalisée hors champ ramène le scroll à sa position.
    const onFocus = (e: FocusEvent) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>('.sig__item');
      const st = tween.scrollTrigger;
      if (!item || !st) return;
      const ratio = Math.min(1, Math.max(0, (item.offsetLeft - viewport.clientWidth * 0.3) / Math.max(1, distance())));
      lenis.scrollTo(st.start + ratio * (st.end - st.start), { immediate: true });
    };
    track.addEventListener('focusin', onFocus);
    return () => track.removeEventListener('focusin', onFocus);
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
    visuals.forEach((v, i) => gsap.fromTo(v, { yPercent: [6, -4, 10][i] ?? 0 }, { yPercent: [-6, 4, -10][i] ?? 0, ease: 'none',
      scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true } }));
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

/* — Curseur (desktop, souris uniquement) : point brun qui grandit avec « Commander » sur les cartes — */
function cursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  dot.innerHTML = '<span class="cursor__dot"><span class="cursor__label">Commander</span></span>';
  document.body.appendChild(dot);
  const x = gsap.quickTo(dot, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(dot, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); dot.dataset.on = 'true'; }, { passive: true });
  document.addEventListener('pointerleave', () => (dot.dataset.on = 'false'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target as HTMLElement;
    dot.dataset.mode = t.closest('[data-cursor="order"]') && !t.closest('a, button') ? 'order' : t.closest('a, button, input, select, textarea, label') ? 'hidden' : '';
  });
}
