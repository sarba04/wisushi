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
  storyScrub();
  ticketPrint();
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

/* — Récit « Du manioc au rouleau » : scène épinglée, pilotée par le scroll (scrub).
 *   Une fenêtre (clip-path) s'ouvre sur le gros plan de la coupe, s'élargit, puis libère le dressage en plein cadre ;
 *   l'image dézoome (2 → 1), un mot géant glisse en fond, 4 chapitres se relaient ligne par ligne.
 *   Aimantation douce sur chaque chapitre (snap) : le lecteur n'est jamais bloqué entre deux états. — */
function storyScrub() {
  const section = $('[data-story]');
  const stage = $('[data-story-stage]');
  const mask = $('[data-story-mask]');
  const img = $('[data-story-img]');
  if (!section || !stage || !mask || !img) return;
  const chapters = $$('[data-story-ch]', section);
  const dots = $$('[data-story-dot]', section);
  const word = $('[data-story-word]', section);
  const shade = $('[data-story-shade]', section);
  const n = chapters.length;

  // Fenêtres successives (haut, droite, bas, gauche, arrondi), animées via des variables CSS :
  // le navigateur abrège les inset() symétriques, ce qui fausserait une interpolation de chaîne.
  type Win = [number, number, number, number, number];
  const windows: Record<'desktop' | 'mobile', Win[]> = {
    desktop: [[30, 14, 30, 56, 999], [18, 10, 18, 48, 999], [9, 6, 9, 42, 24], [0, 0, 0, 0, 0]],
    mobile: [[14, 26, 52, 26, 999], [9, 12, 46, 12, 999], [6, 6, 40, 6, 20], [0, 0, 0, 0, 0]],
  };
  const vars = ([t, r, b, l, rad]: Win) => ({ '--wt': `${t}%`, '--wr': `${r}%`, '--wb': `${b}%`, '--wl': `${l}%`, '--wrad': `${rad}px` });
  const zoom = [2, 1.55, 1.22, 1];

  gsap.matchMedia().add({ desktop: '(min-width: 1024px)', mobile: '(max-width: 1023px)' }, (ctx) => {
    const shapes = ctx.conditions!.desktop ? windows.desktop : windows.mobile;
    gsap.set(mask, vars(shapes[0]));
    gsap.set(img, { scale: zoom[0], transformOrigin: '20% 46%' });
    gsap.set(chapters, { autoAlpha: 0 });
    gsap.set(chapters[0], { autoAlpha: 1 });
    if (shade) gsap.set(shade, { opacity: 0 });

    const setActive = (i: number) => dots.forEach((d, k) => d.toggleAttribute('data-active', k === i));
    setActive(0);

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section, start: 'top top', end: () => `+=${innerHeight * (n - 1) * 1.1}`,
        pin: stage, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true,
        snap: { snapTo: 'labels', duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power2.inOut' },
        onUpdate: (self) => setActive(Math.min(n - 1, Math.round(self.progress * (n - 1)))),
      },
    });
    tl.addLabel('c0', 0);
    if (word) tl.fromTo(word, { xPercent: 4 }, { xPercent: -46, duration: n - 1 }, 0);

    for (let i = 1; i < n; i++) {
      const at = i - 1;
      const prev = chapters[i - 1], next = chapters[i];
      tl.fromTo(mask, vars(shapes[i - 1]), { ...vars(shapes[i]), duration: 1, ease: 'power1.inOut', immediateRender: false }, at)
        .fromTo(img, { scale: zoom[i - 1] }, { scale: zoom[i], duration: 1, ease: 'power1.inOut', immediateRender: false }, at)
        .to(prev.querySelectorAll('.line > span'), { yPercent: -110, duration: 0.35, stagger: 0.04, ease: 'power2.in' }, at)
        .to(prev, { autoAlpha: 0, duration: 0.3 }, at + 0.15)
        .fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, at + 0.45)
        .fromTo(next.querySelectorAll('.line > span'), { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out', immediateRender: false }, at + 0.45)
        .fromTo(next.querySelectorAll('.story__kicker, .story__text, .story__cta'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out', immediateRender: false }, at + 0.55)
        .addLabel(`c${i}`, at + 1);
      if (i === n - 1 && shade) tl.fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 0.6, immediateRender: false }, at + 0.4);
    }
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  });
}

/* — Bon de commande : le ticket « s'imprime » (sort de la fente) au fil du scroll — */
function ticketPrint() {
  const ticket = $('[data-ticket]');
  if (!ticket) return;
  gsap.fromTo(ticket, { clipPath: 'inset(0% 0% 100% 0%)', yPercent: -6 }, {
    clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: ticket, start: 'top 88%', end: 'top 38%', scrub: 0.6 },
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

