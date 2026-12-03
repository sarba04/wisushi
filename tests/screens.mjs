// Captures de vérification : node tests/screens.mjs [baseUrl] [outDir]
// Fait défiler la page pour déclencher les révélations, puis capture la page entière.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:4321';
const out = process.argv[3] || 'docs/screenshots';
const pages = [['home', '/'], ['avis', '/avis'], ['404', '/404']];
const sizes = [[375, 812], [1440, 900]];
const browser = await chromium.launch();
const errors = [];
for (const [w, h] of sizes) {
  for (const [name, path] of pages) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${name}@${w}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}@${w} console: ${m.text()}`); });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1800);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(h * 0.6)) { await page.mouse.wheel(0, Math.round(h * 0.6)); await page.waitForTimeout(140); }
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
    await ctx.close();
  }
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'Aucune erreur JS.');
