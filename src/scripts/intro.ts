/**
 * Ouverture « manioc → semoule → attiéké → sushi » : un nuage de grains (canvas 2D, ~5 200 points)
 * passe d'une forme à l'autre. Rendu direct dans un tampon de pixels (ImageData) : quelques
 * millisecondes par image, même sur un mobile moyen. Aucune dépendance.
 *
 * Étapes : racine de manioc (illustration en grains, ou vraie photo si fournie) → monticule de semoule
 * → attiéké (vraie photo, recadrée sur les grains) → création de la carte (vraie photo), qui apparaît
 * nette à la fin → monogramme → le rideau remonte. « Passer » / Échap interrompt tout.
 */

type Pt = { x: number; y: number; c: number }; // c = couleur 0xAABBGGRR (ordre mémoire RGBA, little-endian)

export const S = 600; // résolution interne du canvas (mis à l'échelle en CSS)
const N = 5200; // nombre de grains
const DOT = 3; // taille d'un grain (px internes)
export const T = { assemble: 850, hold: 240, morph: 760, crisp: 380, mark: 760, leave: 600 } as const;

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const rgba = (r: number, g: number, b: number, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const chan = (c: number, k: number) => (c >>> (k * 8)) & 255;

/* — Échantillonnage d'une forme dessinée sur un canvas hors écran — */
function sample(draw: (ctx: CanvasRenderingContext2D) => void, step = 5): Pt[] {
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  draw(ctx);
  const data = ctx.getImageData(0, 0, S, S).data;
  const pts: Pt[] = [];
  for (let y = 0; y < S; y += step) {
    for (let x = 0; x < S; x += step) {
      const jx = x + Math.random() * step, jy = y + Math.random() * step;
      const i = ((jy | 0) * S + (jx | 0)) * 4;
      if (data[i + 3] > 128) pts.push({ x: jx, y: jy, c: rgba(data[i], data[i + 1], data[i + 2]) });
    }
  }
  return pts;
}

/** Ramène une liste à exactement N points (tirage aléatoire), triés de gauche à droite : les grains glissent en colonnes. */
function fit(pts: Pt[]): Pt[] {
  if (!pts.length) pts = [{ x: S / 2, y: S / 2, c: rgba(247, 233, 216) }];
  const out: Pt[] = [];
  for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
  for (let i = 0; i < N; i++) out.push(pts[i % pts.length]);
  return out.sort((a, b) => a.x - b.x || a.y - b.y);
}

/* — Formes — */

/* — Manioc : illustration réaliste (racines fuselées, écorce fissurée, face coupée, tronçon épluché) — */

type Mode = 'color' | 'height';
/** Hasard reproductible : le dessin couleur et la carte de relief partagent exactement la même géométrie. */
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** Contour d'une racine : fuseau légèrement courbé, plus épais côté tige, pointe effilée. */
function spindle(len: number, r: number, bend: number, cutAt0: boolean) {
  const top: [number, number][] = [], bot: [number, number][] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const prof = cutAt0 ? Math.pow(1 - t, 0.55) * (0.82 + 0.18 * Math.sin(Math.PI * Math.min(1, t * 2.2)))
      : Math.pow(Math.sin(Math.PI * (0.08 + t * 0.92)), 0.7) * Math.pow(1 - t, 0.25);
    const w = Math.max(0.6, r * prof * (1 + 0.04 * Math.sin(t * 23)));
    const c = bend * Math.sin(Math.PI * t);
    top.push([t * len, c - w]); bot.push([t * len, c + w]);
  }
  return { top, bot, rAt: (t: number) => top[Math.round(t * n)] };
}

function rootShape(ctx: CanvasRenderingContext2D, mode: Mode, o: { x: number; y: number; ang: number; len: number; r: number; bend: number; cut: boolean; peeled?: boolean; seed: number }) {
  const rnd = seeded(o.seed);
  const g = spindle(o.len, o.r, o.bend, o.cut);
  ctx.save();
  ctx.translate(o.x, o.y); ctx.rotate(o.ang);
  ctx.beginPath();
  g.top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  [...g.bot].reverse().forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  if (mode === 'height') {
    // Relief cylindrique : clair au milieu de la largeur, sombre sur les bords (profil en demi-cercle).
    const gr = ctx.createLinearGradient(0, -o.r, 0, o.r);
    [[0, 0], [0.12, 90], [0.3, 175], [0.5, 220], [0.7, 175], [0.88, 90], [1, 0]].forEach(([k, v]) => gr.addColorStop(k, `rgb(${v},${v},${v})`));
    ctx.fillStyle = gr; ctx.fill();
  } else {
    ctx.save(); ctx.clip();
    // Base : écorce brune (ou chair ivoire si épluché), modelée par une lumière venant du haut.
    const base = ctx.createLinearGradient(0, -o.r, 0, o.r);
    if (o.peeled) { base.addColorStop(0, '#FBF4E6'); base.addColorStop(0.45, '#F1E4CB'); base.addColorStop(1, '#C9AE86'); }
    else { base.addColorStop(0, '#9A6640'); base.addColorStop(0.35, '#7E4E2C'); base.addColorStop(0.75, '#5E3519'); base.addColorStop(1, '#3E2110'); }
    ctx.fillStyle = base; ctx.fillRect(-10, -o.r * 2, o.len + 20, o.r * 4);
    if (o.peeled) {
      // Chair épluchée : fines traces de couteau et un reste de peau rosée.
      for (let i = 0; i < 70; i++) {
        const x = rnd() * o.len, y = (rnd() * 2 - 1) * o.r;
        ctx.strokeStyle = rnd() < 0.2 ? 'rgba(214,160,140,0.5)' : 'rgba(205,180,140,0.45)';
        ctx.lineWidth = 1 + rnd() * 1.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 + rnd() * 26, y + (rnd() - 0.5) * 3); ctx.stroke();
      }
    } else {
      // Écorce : plaques plus claires, fissures longitudinales, cicatrices annulaires.
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(${170 + rnd() * 40},${120 + rnd() * 30},${80 + rnd() * 20},${0.18 + rnd() * 0.25})`;
        ctx.beginPath(); ctx.ellipse(rnd() * o.len, (rnd() * 2 - 1) * o.r, 6 + rnd() * 22, 2 + rnd() * 6, 0, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 260; i++) {
        const x = rnd() * o.len, y = (rnd() * 2 - 1) * o.r * 1.1, l = 6 + rnd() * 30;
        ctx.strokeStyle = rnd() < 0.7 ? `rgba(40,20,8,${0.35 + rnd() * 0.4})` : `rgba(196,150,106,${0.3 + rnd() * 0.3})`;
        ctx.lineWidth = 0.8 + rnd() * 1.8;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y + (rnd() - 0.5) * 4, x + l, y + (rnd() - 0.5) * 3); ctx.stroke();
      }
      for (let x = 30 + rnd() * 20; x < o.len * 0.9; x += 38 + rnd() * 34) {
        ctx.strokeStyle = 'rgba(46,22,8,0.55)'; ctx.lineWidth = 1.5 + rnd() * 1.5;
        ctx.beginPath(); ctx.moveTo(x, -o.r * 1.2); ctx.bezierCurveTo(x + 6, -o.r * 0.3, x - 6, o.r * 0.3, x + 2, o.r * 1.2); ctx.stroke();
      }
    }
    // Ombre propre sous la racine et reflet sur le dessus.
    const sh = ctx.createLinearGradient(0, -o.r, 0, o.r);
    sh.addColorStop(0, 'rgba(255,240,220,0.18)'); sh.addColorStop(0.25, 'rgba(255,240,220,0)'); sh.addColorStop(0.7, 'rgba(20,8,2,0)'); sh.addColorStop(1, 'rgba(20,8,2,0.45)');
    ctx.fillStyle = sh; ctx.fillRect(-10, -o.r * 2, o.len + 20, o.r * 4);
    ctx.restore();
  }
  // Face coupée, côté tige : écorce fine, cortex rosé, chair blanche fibreuse, cœur.
  if (o.cut) {
    const [, y0] = g.top[0], [, y1] = g.bot[0];
    const ry = (y1 - y0) / 2, cy = (y0 + y1) / 2, rx = ry * 0.42;
    if (mode === 'height') {
      const rg = ctx.createRadialGradient(0, cy, 0, 0, cy, ry);
      rg.addColorStop(0, 'rgb(250,250,250)'); rg.addColorStop(1, 'rgb(200,200,200)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const ring = (k: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, cy, rx * k, ry * k, 0, 0, Math.PI * 2); ctx.fill(); };
      ring(1, '#4A2812'); ring(0.94, '#D9A894'); ring(0.86, '#EBD3C2'); ring(0.8, '#F8F1E3');
      ctx.strokeStyle = 'rgba(214,196,160,0.7)'; ctx.lineWidth = 0.8;
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(Math.cos(a) * rx * 0.78, cy + Math.sin(a) * ry * 0.78); ctx.stroke();
      }
      ring(0.1, '#E2CDA4');
    }
  }
  ctx.restore();
}

/** Rondelle posée à plat : épaisseur brune, puis le dessus blanc cerclé de rose. */
function slice(ctx: CanvasRenderingContext2D, mode: Mode, x: number, y: number, rx: number, ry: number) {
  ctx.save(); ctx.translate(x, y);
  const disk = (dy: number, k: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, dy, rx * k, ry * k, -0.06, 0, Math.PI * 2); ctx.fill(); };
  if (mode === 'height') {
    disk(12, 1, 'rgb(90,90,90)');
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    rg.addColorStop(0, 'rgb(170,170,170)'); rg.addColorStop(1, 'rgb(140,140,140)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, -0.06, 0, Math.PI * 2); ctx.fill();
  } else {
    disk(14, 1, '#3E2110'); disk(10, 1, '#6B3D1F'); disk(0, 1, '#4A2812'); disk(0, 0.95, '#D9A894'); disk(0, 0.88, '#EAD2C0'); disk(0, 0.83, '#F8F1E3');
    ctx.strokeStyle = 'rgba(214,196,160,0.75)'; ctx.lineWidth = 0.8;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rx * 0.8, Math.sin(a) * ry * 0.8); ctx.stroke();
    }
    disk(0, 0.09, '#E2CDA4');
    const hl = ctx.createLinearGradient(0, -ry, 0, ry);
    hl.addColorStop(0, 'rgba(255,255,255,0.18)'); hl.addColorStop(1, 'rgba(120,80,40,0.12)');
    ctx.fillStyle = hl; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.83, ry * 0.83, -0.06, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function maniocScene(ctx: CanvasRenderingContext2D, mode: Mode) {
  rootShape(ctx, mode, { x: 96, y: 196, ang: -0.16, len: 430, r: 42, bend: -10, cut: false, seed: 11 });  // racine du fond, entière
  rootShape(ctx, mode, { x: 70, y: 318, ang: 0.08, len: 450, r: 48, bend: 12, cut: true, seed: 29 });    // racine coupée
  rootShape(ctx, mode, { x: 300, y: 462, ang: -0.1, len: 210, r: 36, bend: 0, cut: true, peeled: true, seed: 47 }); // tronçon épluché
  slice(ctx, mode, 186, 470, 78, 34);                                                                  // rondelle
}

/** Manioc en couleurs (illustration, jamais une photo générée). */
export function drawManioc(ctx: CanvasRenderingContext2D) { maniocScene(ctx, 'color'); }
/** Carte de relief du même dessin : blanc = proche, noir = loin. */
export function maniocHeight(ctx: CanvasRenderingContext2D) { maniocScene(ctx, 'height'); }

/** Monticule de semoule : grains ivoire et sable, quelques poussières en suspension. */
function powder(): Pt[] {
  const pts: Pt[] = [];
  const cx = S / 2, base = 470, w = 230, h = 190;
  const tones = [[247, 236, 219], [240, 226, 204], [233, 214, 186], [252, 244, 230], [214, 180, 138]];
  while (pts.length < N * 1.3) {
    const x = cx + (Math.random() * 2 - 1) * w;
    const u = (x - cx) / w;
    const top = base - h * Math.pow(Math.max(0, 1 - u * u), 0.9) * (0.96 + 0.04 * Math.sin(x * 0.09));
    const y = top + Math.random() * (base - top + 12);
    const t = tones[(Math.random() * (Math.random() < 0.12 ? 5 : 4)) | 0];
    pts.push({ x, y, c: rgba(t[0], t[1], t[2]) });
  }
  // Poussière : un léger nuage au-dessus du sommet, plus dense au centre.
  for (let i = 0; i < N * 0.05; i++) {
    const t = tones[3];
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
    pts.push({ x: cx + Math.cos(a) * r * w * 0.8, y: base - h - 50 + Math.sin(a) * r * 60, c: rgba(t[0], t[1], t[2], 90 + ((Math.random() * 90) | 0)) });
  }
  return pts;
}

/** Photo recadrée dans un disque (assiette vue de dessus). fx/fy : centre du recadrage (0–1), zoom ≥ 1. */
export function photoDisc(img: HTMLImageElement, fx = 0.5, fy = 0.5, zoom = 1) {
  return (ctx: CanvasRenderingContext2D) => {
    const r = S * 0.43;
    ctx.save();
    ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2); ctx.clip();
    const scale = Math.max((2 * r) / img.naturalWidth, (2 * r) / img.naturalHeight) * zoom;
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    ctx.drawImage(img, S / 2 - w * fx, S / 2 - h * fy, w, h);
    ctx.restore();
  };
}

export const load = (src: string) =>
  new Promise<HTMLImageElement | null>((res) => {
    if (!src) return res(null);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });

export function runIntro() {
  const h = document.documentElement;
  const root = document.querySelector<HTMLElement>('[data-intro]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-intro-canvas]');
  if (!root || !canvas || !h.classList.contains('has-intro') || h.classList.contains('intro-done')) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) { h.classList.add('intro-done'); return; }
  canvas.width = canvas.height = S;

  const caps = [...root.querySelectorAll<HTMLElement>('[data-step]')];
  const showCap = (k: number) => caps.forEach((c, i) => {
    c.toggleAttribute('data-on', i === k);
    c.toggleAttribute('data-off', i < k);
  });

  const imgs = {
    manioc: load(canvas.dataset.manioc ?? ''),
    attieke: load(canvas.dataset.attieke ?? ''),
  };
  let sushiLoad: Promise<HTMLImageElement | null> | null = null; // chargée plus tard : ne concurrence pas l'image du hero
  let sushiImg: HTMLImageElement | null = null;
  let stopped = false;
  const finish = () => { stopped = true; h.classList.add('intro-done'); };
  // « Passer » / Échap (gérés par main.ts) posent intro-done : on arrête la boucle.
  new MutationObserver((_, o) => { if (h.classList.contains('intro-done')) { stopped = true; o.disconnect(); } })
    .observe(h, { attributes: true, attributeFilter: ['class'] });

  // Départ : grains dispersés dans tout le cadre.
  const scatter: Pt[] = Array.from({ length: N }, () => ({ x: Math.random() * S, y: Math.random() * S, c: rgba(214, 180, 138, 0) }))
    .sort((a, b) => a.x - b.x);
  // Chaque grain a son retard et sa dérive propres : l'effet « poussière ».
  const delay = Float32Array.from({ length: N }, () => Math.random() * 0.32);
  const dx = Float32Array.from({ length: N }, () => (Math.random() * 2 - 1) * 46);
  const dy = Float32Array.from({ length: N }, () => (Math.random() * 2 - 1) * 46 - 20);

  const buf = ctx.createImageData(S, S);
  const px = new Uint32Array(buf.data.buffer);

  /** Dessine l'état intermédiaire entre deux formes (p = 0 → a, p = 1 → b). */
  const frame = (a: Pt[], b: Pt[], p: number, fade = 1) => {
    px.fill(0);
    for (let i = 0; i < N; i++) {
      const q = ease(clamp((p - delay[i]) / 0.68));
      const lift = Math.sin(Math.PI * q);
      const pa = a[i], pb = b[i];
      const x = (pa.x + (pb.x - pa.x) * q + dx[i] * lift) | 0;
      const y = (pa.y + (pb.y - pa.y) * q + dy[i] * lift) | 0;
      if (x < 0 || y < 0 || x > S - DOT || y > S - DOT) continue;
      const mix = (k: number) => chan(pa.c, k) + (chan(pb.c, k) - chan(pa.c, k)) * q;
      const col = rgba(mix(0) | 0, mix(1) | 0, mix(2) | 0, (mix(3) * fade) | 0);
      let o = y * S + x;
      for (let r = 0; r < DOT; r++, o += S) { px[o] = col; px[o + 1] = col; px[o + 2] = col; }
    }
    ctx.putImageData(buf, 0, 0);
  };

  const rule = root.querySelector<HTMLElement>('.intro__rule');
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  /** Joue une transition a → b sur `dur` ms. */
  const morph = (a: Pt[], b: Pt[], dur: number, after?: (p: number) => void) =>
    new Promise<void>((resolve) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        if (stopped) return resolve();
        const p = clamp((now - t0) / dur);
        frame(a, b, p);
        after?.(p);
        if (p < 1) requestAnimationFrame(tick); else resolve();
      };
      requestAnimationFrame(tick);
    });

  const total = T.assemble + 3 * (T.hold + T.morph) + T.crisp;
  const start = performance.now();
  const progress = () => rule?.style.setProperty('--p', String(clamp((performance.now() - start) / total)));

  (async () => {
    // 1. Le manioc
    const mImg = await Promise.race([imgs.manioc, wait(250).then(() => null)]);
    const manioc = fit(sample(mImg ? photoDisc(mImg, 0.5, 0.55, 1.05) : drawManioc, 5));
    showCap(0);
    await morph(scatter, manioc, T.assemble, progress);
    await wait(T.hold + 260); // le manioc, point de départ, reste un peu plus longtemps à l'écran
    if (stopped) return;

    // 2. … devient semoule
    sushiLoad = load(canvas.dataset.sushi ?? '');
    const flour = fit(powder());
    showCap(1);
    await morph(manioc, flour, T.morph, progress);
    await wait(T.hold);
    if (stopped) return;

    // 3. … puis attiéké (vraie photo, recadrée sur les grains, à droite du poisson)
    const aImg = await Promise.race([imgs.attieke, wait(400).then(() => null)]);
    const attieke = aImg ? fit(sample(photoDisc(aImg, 0.58, 0.44, 4.4), 5)) : flour.map((p) => ({ ...p, y: p.y - 140 }));
    showCap(2);
    await morph(flour, attieke, T.morph, progress);
    await wait(T.hold);
    if (stopped) return;

    // 4. … et se roule en sushi (vraie photo de la carte), qui devient nette
    sushiImg = await Promise.race([sushiLoad ?? Promise.resolve(null), wait(400).then(() => null)]);
    if (sushiImg) {
      const draw = photoDisc(sushiImg, 0.5, 0.52, 1.15);
      const sushi = fit(sample(draw, 5));
      showCap(3);
      await morph(attieke, sushi, T.morph, progress);
      // Netteté : la vraie photo apparaît par-dessus les grains.
      const t0 = performance.now();
      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          if (stopped) return resolve();
          const p = clamp((now - t0) / T.crisp);
          frame(attieke, sushi, 1, 1 - p * 0.6);
          ctx.globalAlpha = ease(p);
          draw(ctx);
          ctx.globalAlpha = 1;
          progress();
          if (p < 1) requestAnimationFrame(tick); else resolve();
        };
        requestAnimationFrame(tick);
      });
    }
    if (stopped) return;

    // 5. Monogramme, puis le rideau remonte
    rule?.style.setProperty('--p', '1');
    root.dataset.phase = 'mark';
    await wait(T.mark);
    if (stopped) return;
    root.dataset.phase = 'leave';
    await wait(T.leave);
    finish();
  })();
}
