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

/** Racine de manioc : corps fuselé, écorce brune striée, face coupée à chair ivoire. Illustration, pas une photo. */
export function drawManioc(ctx: CanvasRenderingContext2D) {
  const root = (x0: number, y0: number, x1: number, y1: number, r0: number, r1: number) => {
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(ang);
    // Corps
    ctx.beginPath();
    ctx.moveTo(0, -r0);
    ctx.bezierCurveTo(len * 0.35, -r0 * 1.08, len * 0.75, -r1 * 2.2, len, 0);
    ctx.bezierCurveTo(len * 0.75, r1 * 2.2, len * 0.35, r0 * 1.08, 0, r0);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -r0, 0, r0);
    g.addColorStop(0, '#D6A574'); g.addColorStop(0.45, '#B98256'); g.addColorStop(1, '#8E5B36');
    ctx.fillStyle = g;
    ctx.fill();
    // Écorce : stries et anneaux plus sombres
    ctx.clip();
    ctx.strokeStyle = '#7A4A28';
    for (let s = 18; s < len; s += 26 + Math.random() * 14) {
      ctx.lineWidth = 3 + Math.random() * 3;
      ctx.beginPath(); ctx.moveTo(s, -r0 * 1.2); ctx.quadraticCurveTo(s + 8, 0, s - 4, r0 * 1.2); ctx.stroke();
    }
    ctx.strokeStyle = '#E3BE90';
    ctx.lineWidth = 2;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(0, k * r0 * 0.35); ctx.lineTo(len, k * r1 * 0.3); ctx.stroke(); }
    ctx.restore();
    // Face coupée (côté épais)
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, 0, r0 * 0.42, r0 * 1.02, 0, 0, Math.PI * 2); ctx.fillStyle = '#9C673E'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, r0 * 0.36, r0 * 0.9, 0, 0, Math.PI * 2); ctx.fillStyle = '#D9B98F'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, r0 * 0.31, r0 * 0.8, 0, 0, Math.PI * 2); ctx.fillStyle = '#F6ECDB'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, r0 * 0.06, r0 * 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = '#D6B48A'; ctx.fill();
    ctx.restore();
  };
  root(150, 250, 520, 110, 64, 10); // racine du fond
  root(110, 400, 500, 330, 82, 12); // racine principale
  // Rondelle posée devant
  ctx.save();
  ctx.translate(230, 480);
  ctx.beginPath(); ctx.ellipse(0, 10, 82, 38, -0.08, 0, Math.PI * 2); ctx.fillStyle = '#9C673E'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 82, 38, -0.08, 0, Math.PI * 2); ctx.fillStyle = '#D9B98F'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 72, 32, -0.08, 0, Math.PI * 2); ctx.fillStyle = '#F6ECDB'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, -0.08, 0, Math.PI * 2); ctx.fillStyle = '#D6B48A'; ctx.fill();
  ctx.restore();
}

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
