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

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

export function initMotion() {
  document.documentElement.classList.add('motion-ready');
  gsap.defaults({ ease: ease.out, duration: dur.reveal });
  const lenis = initLenis();
  heroParallax();
  marqueeVelocity();
  craft();
  steps();
  reviewColumns();
  addEventListener('reviews:rendered', () => { reviewColumns(); ScrollTrigger.refresh(); });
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

/* — Hero : au scroll, le média s'enfonce lentement (scale + parallaxe ≤ 10 %), le texte s'éloigne et s'efface — */
function heroParallax() {
  const hero = $('[data-hero]');
  const media = $('[data-hero-figure]');
  const content = $('[data-hero-content]');
  if (!hero || !media) return;
  const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
  gsap.to(media, { yPercent: 10, scale: 1.06, ease: 'none', scrollTrigger: st });
  if (content) gsap.to(content, { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: { ...st, end: 'bottom 20%' } });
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

