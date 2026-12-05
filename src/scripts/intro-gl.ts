/**
 * Ouverture « manioc → semoule → attiéké → sushi », version WebGL.
 *
 * ~40 000 grains (22 000 sur mobile) calculés par la carte graphique. Chaque grain prend sa couleur
 * et son relief (profondeur selon la luminosité) dans les vraies photos : attiéké, création de la carte,
 * et la vraie photo de manioc dès qu'elle est fournie (sinon une racine dessinée).
 * La scène respire en 3D (légère rotation, perspective), la semoule tombe avec un effet de gravité,
 * le sushi se recompose en pivotant, puis la vraie photo apparaît nette exactement à sa place.
 *
 * Renvoie false si WebGL n'est pas disponible : la version canvas 2D (intro.ts) prend alors le relais.
 */
import { S, T, ease, clamp, drawManioc, photoDisc, load } from './intro';

type Stage = { pos: Float32Array; col: Float32Array };

const VERT = `
attribute vec3 aA; attribute vec3 aB; attribute vec4 aCA; attribute vec4 aCB; attribute vec4 aR;
uniform float uP, uGrav, uRotY, uRotX, uTime, uScale, uSize, uDpr, uFade;
uniform vec2 uCenter, uView;
varying vec4 vCol;
void main() {
  float q = clamp((uP - aR.x * 0.38) / 0.62, 0.0, 1.0);
  float e = q < 0.5 ? 4.0 * q * q * q : 1.0 - pow(-2.0 * q + 2.0, 3.0) / 2.0;
  vec3 p = mix(aA, aB, e);
  // Gravité : la matière tombe (accélération), au lieu de glisser.
  p.y = mix(p.y, mix(aA.y, aB.y, q * q), uGrav);
  // Tourbillon de poussière pendant la transformation.
  float lift = sin(3.14159 * q);
  p += aR.yzw * 70.0 * lift * (1.0 - 0.6 * uGrav);
  // Respiration de la scène autour du grain.
  p.x += sin(uTime * 1.3 + aR.x * 40.0) * 0.6;
  p.y += cos(uTime * 1.1 + aR.y * 40.0) * 0.6;
  float cy = cos(uRotY), sy = sin(uRotY), cx = cos(uRotX), sx = sin(uRotX);
  p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
  float k = 1100.0 / (1100.0 - p.z);
  vec2 s = uCenter + p.xy * uScale * k;
  gl_Position = vec4(s.x / uView.x * 2.0 - 1.0, 1.0 - s.y / uView.y * 2.0, 0.0, 1.0);
  gl_PointSize = max(1.0, uSize * uScale * k * uDpr);
  vec4 c = mix(aCA, aCB, e);
  c.rgb *= 0.92 + 0.12 * sin(uTime * 4.0 + aR.x * 90.0); // scintillement des grains
  c.a *= uFade;
  vCol = c;
}`;

const FRAG = `
precision mediump float;
varying vec4 vCol;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d) * 2.0;
  if (r > 1.0) discard;
  // Grain légèrement bombé : éclairé en haut à gauche, ombré en bas à droite.
  float shade = 0.78 + 0.32 * (1.0 - r) + 0.18 * (-d.x - d.y);
  gl_FragColor = vec4(vCol.rgb * shade, vCol.a * smoothstep(1.0, 0.7, r));
}`;

export function runIntroGL(): boolean {
  const h = document.documentElement;
  const root = document.querySelector<HTMLElement>('[data-intro]');
  const frameEl = document.querySelector<HTMLCanvasElement>('[data-intro-canvas]');
  const glCanvas = document.querySelector<HTMLCanvasElement>('[data-intro-gl]');
  if (!root || !frameEl || !glCanvas || !h.classList.contains('has-intro') || h.classList.contains('intro-done')) return true;
  const gl = glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return false;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return false;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);
  root.dataset.mode = 'gl';

  const small = Math.min(innerWidth, innerHeight) < 700;
  const N = small ? 16000 : 40000;
  const STEP = small ? 3 : 2;
  const SIZE = small ? 3.4 : 2.4; // diamètre d'un grain, en unités de scène

  /* — Attributs — */
  const buf = (name: string, size: number) => {
    const b = gl.createBuffer()!;
    const loc = gl.getAttribLocation(prog, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    return (data: Float32Array) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); };
  };
  const setA = buf('aA', 3), setB = buf('aB', 3), setCA = buf('aCA', 4), setCB = buf('aCB', 4), setR = buf('aR', 4);
  const rnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 2 - 1);
    rnd[i * 4] = Math.random();
    rnd[i * 4 + 1] = Math.sin(b) * Math.cos(a) * Math.random();
    rnd[i * 4 + 2] = Math.sin(b) * Math.sin(a) * Math.random() - 0.35; // la poussière monte un peu
    rnd[i * 4 + 3] = Math.cos(b) * Math.random() * 1.5;
  }
  setR(rnd);

  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { p: U('uP'), grav: U('uGrav'), rotY: U('uRotY'), rotX: U('uRotX'), time: U('uTime'), scale: U('uScale'),
    size: U('uSize'), dpr: U('uDpr'), fade: U('uFade'), center: U('uCenter'), view: U('uView') };
  gl.uniform1f(u.size, SIZE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  /* — Mise à l'échelle : la scène (600 unités) occupe le cadre du canvas 2D, centré sur lui — */
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const layout = () => {
    const w = innerWidth, hh = innerHeight;
    glCanvas.width = Math.round(w * dpr); glCanvas.height = Math.round(hh * dpr);
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    const r = frameEl.getBoundingClientRect();
    gl.uniform2f(u.view, w, hh);
    gl.uniform2f(u.center, r.left + r.width / 2, r.top + r.height / 2);
    gl.uniform1f(u.scale, r.width / S);
    gl.uniform1f(u.dpr, dpr);
  };
  layout();
  addEventListener('resize', layout);

  /* — Formes → grains (coordonnées centrées, profondeur selon la luminosité) — */
  const fromDraw = (draw: (c: CanvasRenderingContext2D) => void, relief = 60): Stage => {
    // Échantillonnage à demi-résolution (4× moins de pixels à lire), coordonnées remises à l'échelle de la scène.
    const R = S / 2, st = STEP / 2;
    const cv = document.createElement('canvas');
    cv.width = cv.height = R;
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    ctx.scale(0.5, 0.5);
    draw(ctx);
    const d = ctx.getImageData(0, 0, R, R).data;
    const cand: number[] = [];
    for (let y = 0; y < R; y += st) for (let x = 0; x < R; x += st) {
      const jx = x + Math.random() * st, jy = y + Math.random() * st;
      const i = ((jy | 0) * R + (jx | 0)) * 4;
      if (d[i + 3] < 128) continue;
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      cand.push(jx * 2 - S / 2, jy * 2 - S / 2, (lum - 0.45) * relief + (Math.random() - 0.5) * 8, r, g, b, 1);
    }
    return pack(cand);
  };

  /** Monticule de semoule en 3D (vue de trois quarts), avec une poussière en suspension. */
  const powder = (): Stage => {
    const cand: number[] = [];
    const tones = [[247, 236, 219], [240, 226, 204], [233, 214, 186], [252, 244, 230], [214, 180, 138]].map((t) => t.map((v) => v / 255));
    const base = 175, w = 230, hgt = 200;
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * w;
      const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9;
      const top = base - hgt * Math.pow(Math.max(0, 1 - (r / w) ** 2), 0.95);
      const y = top + Math.pow(Math.random(), 3) * (base - top) + z * 0.18; // vue légèrement plongeante
      const t = tones[(Math.random() * (Math.random() < 0.12 ? 5 : 4)) | 0];
      cand.push(x, y, z, t[0], t[1], t[2], 1);
    }
    for (let i = 0; i < N * 0.06; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
      cand.push(Math.cos(a) * r * w * 0.9, base - hgt - 40 + Math.sin(a) * r * 70, (Math.random() - 0.5) * 120, tones[3][0], tones[3][1], tones[3][2], 0.55);
    }
    return pack(cand);
  };

  /** Tirage de N grains parmi les candidats (x, y, z, r, g, b, a), triés de gauche à droite : les grains voyagent en colonnes. */
  function pack(cand: number[]): Stage {
    const count = cand.length / 7;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 4);
    if (!count) return { pos, col };
    const idx = new Uint32Array(N);
    for (let i = 0; i < N; i++) idx[i] = (Math.random() * count) | 0;
    const key = new Float32Array(N);
    for (let i = 0; i < N; i++) key[i] = cand[idx[i] * 7];
    const order = Uint32Array.from({ length: N }, (_, i) => i).sort((a, b) => key[a] - key[b]);
    for (let i = 0; i < N; i++) {
      const o = idx[order[i]] * 7;
      pos[i * 3] = cand[o]; pos[i * 3 + 1] = cand[o + 1]; pos[i * 3 + 2] = cand[o + 2];
      col[i * 4] = cand[o + 3]; col[i * 4 + 1] = cand[o + 4]; col[i * 4 + 2] = cand[o + 5]; col[i * 4 + 3] = cand[o + 6];
    }
    return { pos, col };
  }

  const scatter = (): Stage => {
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 2 - 1), r = 300 + Math.random() * 500;
      pos[i * 3] = Math.sin(b) * Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(b) * Math.sin(a) * r; pos[i * 3 + 2] = Math.cos(b) * r * 0.5;
      col[i * 4] = 0.84; col[i * 4 + 1] = 0.7; col[i * 4 + 2] = 0.54; col[i * 4 + 3] = 0;
    }
    return { pos, col };
  };

  /* — Boucle de rendu — */
  const caps = [...root.querySelectorAll<HTMLElement>('[data-step]')];
  const showCap = (k: number) => caps.forEach((c, i) => { c.toggleAttribute('data-on', i === k); c.toggleAttribute('data-off', i < k); });
  const rule = root.querySelector<HTMLElement>('.intro__rule');
  let stopped = false;
  new MutationObserver((_, o) => { if (h.classList.contains('intro-done')) { stopped = true; o.disconnect(); removeEventListener('resize', layout); } })
    .observe(h, { attributes: true, attributeFilter: ['class'] });

  const t0 = performance.now();
  let p = 0, grav = 0, fade = 1, rotTarget = 0, rot = 0, breath = 1, breathTarget = 1;
  let raf = 0;
  const draw = (now: number) => {
    if (stopped) return;
    const t = (now - t0) / 1000;
    rot += (rotTarget - rot) * 0.06;
    breath += (breathTarget - breath) * 0.08;
    gl.uniform1f(u.time, t);
    gl.uniform1f(u.p, p);
    gl.uniform1f(u.grav, grav);
    gl.uniform1f(u.fade, fade);
    // Respiration 3D de la scène ; elle s'éteint quand la vraie photo doit se superposer aux grains.
    gl.uniform1f(u.rotY, rot + Math.sin(t * 0.7) * 0.16 * breath);
    gl.uniform1f(u.rotX, (0.12 + Math.cos(t * 0.5) * 0.06) * breath);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, N);
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const total = T.assemble + 3 * (T.hold + T.morph) + T.crisp + 900;
  const progress = () => rule?.style.setProperty('--p', String(clamp((performance.now() - t0) / total)));
  let cur: Stage = scatter();

  const morph = (next: Stage, dur: number, opts: { grav?: number; rot?: number } = {}) => new Promise<void>((resolve) => {
    setA(cur.pos); setCA(cur.col); setB(next.pos); setCB(next.col);
    grav = opts.grav ?? 0;
    if (opts.rot !== undefined) rotTarget = opts.rot;
    const s = performance.now();
    const tick = (now: number) => {
      if (stopped) return resolve();
      p = clamp((now - s) / dur);
      progress();
      if (p < 1) requestAnimationFrame(tick); else { cur = next; resolve(); }
    };
    requestAnimationFrame(tick);
  });

  const imgs = { manioc: load(frameEl.dataset.manioc ?? ''), attieke: load(frameEl.dataset.attieke ?? '') };
  let sushiLoad: Promise<HTMLImageElement | null> | null = null;
  const crisp = frameEl.getContext('2d')!;
  frameEl.width = frameEl.height = S;

  (async () => {
    // On laisse d'abord la page charger son image principale (au plus 1,2 s) : l'ouverture ne la ralentit pas.
    await new Promise((r) => {
      if (document.readyState === 'complete') return requestAnimationFrame(() => setTimeout(r, 0));
      addEventListener('load', () => setTimeout(r, 0), { once: true });
      setTimeout(r, 1200);
    });
    const mImg = await Promise.race([imgs.manioc, wait(250).then(() => null)]);
    const manioc = fromDraw(mImg ? photoDisc(mImg, 0.5, 0.55, 1.05) : drawManioc, mImg ? 60 : 90);
    showCap(0);
    await morph(manioc, T.assemble + 100, { rot: -0.35 });
    rotTarget = 0;
    await wait(T.hold + 150);
    if (stopped) return;

    sushiLoad = load(frameEl.dataset.sushi ?? '');
    await new Promise((r) => setTimeout(r, 0));
    const flour = powder();
    showCap(1);
    await morph(flour, T.morph + 60, { grav: 1 });
    await wait(T.hold);
    if (stopped) return;

    const aImg = await Promise.race([imgs.attieke, wait(400).then(() => null)]);
    const attieke = aImg ? fromDraw(photoDisc(aImg, 0.585, 0.45, 4.4), 70) : flour;
    showCap(2);
    await morph(attieke, T.morph + 100, { rot: 0.3 });
    rotTarget = 0;
    await wait(T.hold - 40);
    if (stopped) return;

    const sImg = await Promise.race([sushiLoad, wait(400).then(() => null)]);
    if (sImg) {
      const disc = photoDisc(sImg, 0.5, 0.52, 1.15);
      const sushi = fromDraw(disc, 55);
      showCap(3);
      await morph(sushi, T.morph + 120, { rot: -0.6 });
      // Le sushi se pose face à nous, puis la vraie photo apparaît nette, à la place exacte des grains.
      rotTarget = 0;
      breathTarget = 0;
      await wait(300);
      disc(crisp);
      root.dataset.crisp = '';
      const s = performance.now();
      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          if (stopped) return resolve();
          fade = 1 - clamp((now - s) / (T.crisp + 80));
          progress();
          if (fade > 0) requestAnimationFrame(tick); else resolve();
        };
        requestAnimationFrame(tick);
      });
    }
    if (stopped) return;
    rule?.style.setProperty('--p', '1');
    root.dataset.phase = 'mark';
    await wait(T.mark);
    if (stopped) return;
    root.dataset.phase = 'leave';
    await wait(T.leave);
    stopped = true;
    cancelAnimationFrame(raf);
    h.classList.add('intro-done');
  })();
  return true;
}
