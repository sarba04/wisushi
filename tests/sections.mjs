// Captures par section (viewport) : node tests/sections.mjs [base] [outDir] [width] [height]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [base = 'http://localhost:4321', out = 'docs/screenshots', W = '1440', H = '900'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +W, height: +H } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(base + '/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2600);
await p.screenshot({ path: `${out}/s-${W}-00-hero.png` });
const ids = ['concept', 'carte', 'carte+', 'savoir-faire', 'commander', 'commander+', 'avis', 'suivez-nous', 'footer'];
let i = 1;
for (const id of ids) {
  await p.evaluate((id) => {
    const [name, plus] = id.split('+');
    const el = name === 'footer' ? document.querySelector('[data-footer]') : document.getElementById(name);
    const y = el.getBoundingClientRect().top + scrollY + (plus !== undefined ? innerHeight * 1.1 : 0);
    window.scrollTo(0, y);
  }, id);
  // petites molettes pour déclencher ScrollTrigger/IO, puis attente des transitions
  await p.mouse.wheel(0, 40); await p.waitForTimeout(400); await p.mouse.wheel(0, -40); await p.waitForTimeout(1400);
  await p.screenshot({ path: `${out}/s-${W}-${String(i++).padStart(2, '0')}-${id.replace('+', '-b')}.png` });
}
await b.close();
console.log(errs.length ? errs.join('\n') : 'ok');
