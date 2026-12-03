// Tests de bout en bout (navigateur) : node tests/e2e.mjs [base] [photoAvecExif]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [base = 'http://localhost:4321', exifPhoto] = process.argv.slice(2);
const b = await chromium.launch();
let fails = 0;
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${label} ${extra}`); if (!cond) fails++; };

// 1. Liens WhatsApp
{
  const p = await b.newPage();
  await p.goto(base + '/');
  const links = await p.$$eval('a[data-track="whatsapp_click"]', (as) => as.map((a) => ({ href: a.href, product: a.dataset.product, placement: a.dataset.placement })));
  const decode = (h) => decodeURIComponent(new URL(h).searchParams.get('text'));
  const expected = {
    'crunchy-truite-avocat': 'Bonjour WITISUSHI, je souhaite commander 6 pièces de Crunchy Truite Avocat.',
    'crunchy-thon-avocat': 'Bonjour WITISUSHI, je souhaite commander 6 pièces de Crunchy Thon Avocat.',
    'makis-thon-frit-avocat': 'Bonjour WITISUSHI, je souhaite commander 6 pièces de Makis Thon Frit Avocat.',
    'makis-truite-frite-avocat': 'Bonjour WITISUSHI, je souhaite commander 6 pièces de Makis Truite Frite Avocat.',
    general: 'Bonjour WITISUSHI, je souhaite passer une commande.',
  };
  for (const l of links) ok(l.href.startsWith('https://wa.me/212619484381?text=') && decode(l.href) === expected[l.product], `WhatsApp ${l.placement}/${l.product}`, `→ « ${decode(l.href)} »`);
  ok(links.filter((l) => l.placement === 'card').length === 4, 'WhatsApp : 4 cartes produit');
  for (const pl of ['hero', 'steps', 'floating', 'footer', 'header']) ok(links.some((l) => l.placement === pl), `WhatsApp placement ${pl}`);
  await p.close();
}

// 1 bis. Bon de commande : « + » sur la carte, quantités, total, message WhatsApp, bouton flottant
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(base + '/');
  await p.evaluate(() => sessionStorage.removeItem('wt-cart'));
  await p.reload();
  await p.waitForSelector('[data-ticket]:not([hidden])');
  await p.click('[data-cart-add="crunchy-truite-avocat"]');
  ok(await p.isVisible('[data-cart-inc="crunchy-truite-avocat"]'), 'Carte : « Ajouter » devient un sélecteur de quantité');
  await p.click('[data-cart-inc="crunchy-truite-avocat"]');
  await p.click('[data-qty-plus="makis-truite-frite-avocat"]');
  const total = await p.textContent('[data-cart-total]');
  ok(total === '335', 'Bon de commande : total 2 × 120 + 95 = 335 DH', `→ ${total}`);
  const href = await p.getAttribute('[data-cart-send]', 'href');
  const msg = decodeURIComponent(new URL(href).searchParams.get('text'));
  const expected = 'Bonjour WITISUSHI, je souhaite commander :\n• 2 × Crunchy Truite Avocat (6 pièces)\n• 1 × Makis Truite Frite Avocat (6 pièces)\nTotal : 335 DH.';
  ok(href.startsWith('https://wa.me/212619484381?text=') && msg === expected, 'Bon de commande : message WhatsApp', `→ « ${msg} »`);
  const fl = await p.getAttribute('[data-floating-wa]', 'href');
  ok(fl === href, 'Bouton flottant : envoie le même bon de commande');
  ok((await p.textContent('[data-cart-count="crunchy-truite-avocat"]')) === '2', 'Carte : quantité affichée dans la ligne');
  const sum = await p.textContent('[data-cart-summary]');
  ok(sum.includes('2 créations') && sum.includes('335 DH'), 'Carte : récapitulatif « Voir ma commande »', `→ ${sum}`);
  await p.click('[data-qty-minus="crunchy-truite-avocat"]');
  await p.click('[data-qty-minus="crunchy-truite-avocat"]');
  await p.click('[data-qty-minus="makis-truite-frite-avocat"]');
  const back = decodeURIComponent(new URL(await p.getAttribute('[data-cart-send]', 'href')).searchParams.get('text'));
  ok(back === 'Bonjour WITISUSHI, je souhaite passer une commande.', 'Bon vide : message général');
  ok(await p.isVisible('[data-cart-add="crunchy-truite-avocat"]') && await p.isHidden('[data-cart-summary]'), 'Bon vide : « Ajouter » revient, récapitulatif masqué');
  await p.close();
}

// 1 ter. Tiroir d'avis sur ordinateur : la molette fait défiler le formulaire (le smooth scroll ne la bloque pas)
{
  const p = await b.newPage({ viewport: { width: 1440, height: 800 } });
  await p.addInitScript(() => sessionStorage.setItem('wt-intro', '1'));
  await p.goto(base + '/');
  await p.waitForFunction(() => document.documentElement.classList.contains('motion-ready'), null, { timeout: 15000 });
  await p.evaluate(() => document.querySelector('[data-open-drawer]').scrollIntoView());
  await p.waitForTimeout(500);
  await p.click('[data-open-drawer]');
  await p.waitForTimeout(600);
  const box = await p.locator('.drawer__body').boundingBox();
  await p.mouse.move(box.x + 100, box.y + 200);
  for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(80); }
  await p.waitForTimeout(500);
  const visible = await p.locator('.drawer button[type=submit]').evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight);
  ok(visible, 'Tiroir d’avis : la molette descend jusqu’au bouton « Envoyer »');
  await p.close();
}

// 2. Formulaire d'avis (drawer) : validation, photo sans EXIF, envoi
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  let sent = null;
  await p.route('**/.netlify/functions/submit-review', async (r) => { sent = JSON.parse(r.request().postData()); await r.fulfill({ status: 201, body: '{"ok":true}' }); });
  await p.goto(base + '/');
  await p.evaluate(() => document.getElementById('avis').scrollIntoView());
  await p.click('[data-empty] [data-open-drawer]');
  await p.waitForSelector('#review-drawer[open]');
  await p.waitForTimeout(500);
  await p.click('#review-form-drawer [data-submit]');
  const summaryFocused = await p.evaluate(() => document.activeElement?.matches('[data-error-summary]'));
  const errCount = await p.$$eval('#review-form-drawer [data-error-list] li', (l) => l.length);
  ok(summaryFocused && errCount === 4, 'Formulaire vide : résumé d’erreurs focalisé', `(${errCount} erreurs)`);
  await p.click('#review-form-drawer label.rf__star:nth-child(4)');
  await p.fill('#review-form-drawer-name', 'Aïcha K.');
  await p.selectOption('#review-form-drawer-product', 'crunchy-thon-avocat');
  await p.fill('#review-form-drawer-comment', 'Une vraie découverte, la texture du manioc est étonnante.');
  ok((await p.textContent('#review-form-drawer [data-counter]')).startsWith('57 / 500'), 'Compteur de caractères');
  if (exifPhoto) {
    await p.setInputFiles('#review-form-drawer input[type=file]', exifPhoto);
    await p.waitForSelector('#review-form-drawer [data-photo-preview]:not([hidden])', { timeout: 8000 });
  }
  await p.check('#review-form-drawer input[name=consent]');
  await p.click('#review-form-drawer [data-submit]');
  await p.waitForSelector('#review-form-drawer [data-success]:not([hidden])', { timeout: 8000 });
  ok(true, 'Envoi → message de succès');
  ok(sent?.rating === 4 && sent.display_name === 'Aïcha K.' && sent.consent === true && sent.product_id === 'crunchy-thon-avocat', 'Charge utile envoyée');
  if (exifPhoto && sent?.photo) {
    const buf = Buffer.from(sent.photo.split(',')[1], 'base64');
    const isWebp = buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP';
    const hasExif = buf.includes(Buffer.from('EXIF')) || buf.includes(Buffer.from('Exif')) || buf.includes(Buffer.from('SecretPhone'));
    ok(isWebp && !hasExif && buf.length < 1.5 * 1024 * 1024, 'Photo : WebP, sans EXIF/GPS, < 1,5 Mo', `(${Math.round(buf.length / 1024)} Ko)`);
  }
  await p.close();
}

// 3. Sans JavaScript : tout le contenu est visible
{
  const ctx = await b.newContext({ javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto(base + '/');
  const hidden = await p.$$eval('[data-reveal], .hero__title .line > span', (els) => els.filter((e) => getComputedStyle(e).opacity === '0' || getComputedStyle(e).clipPath.includes('100%')).length);
  ok(hidden === 0, 'Sans JS : aucun contenu masqué');
  ok(!(await p.isVisible('[data-intro]')), 'Sans JS : pas d’intro');
  await ctx.close();
}

// 4. Mouvement réduit : pas d'intro, pas de Lenis, pas de moteur GSAP
{
  const ctx = await b.newContext({ reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  const st = await p.evaluate(() => ({ intro: document.documentElement.classList.contains('has-intro'), lenis: document.documentElement.classList.contains('lenis'), ready: document.documentElement.classList.contains('motion-ready') }));
  ok(!st.intro && !st.lenis && !st.ready, 'Mouvement réduit : ni intro, ni Lenis, ni GSAP');
  await ctx.close();
}

// 5. Intro une fois par session, Échap / Passer
{
  const p = await b.newPage();
  await p.goto(base + '/');
  ok(await p.evaluate(() => document.documentElement.classList.contains('has-intro')), 'Intro : jouée à la 1re visite');
  await p.reload();
  ok(!(await p.evaluate(() => document.documentElement.classList.contains('has-intro'))), 'Intro : pas rejouée dans la session');
  await p.close();
}

// 6. Démo : exemples libellés, et aucun en temps normal
{
  const p = await b.newPage();
  await p.goto(base + '/?demo=1');
  await p.waitForTimeout(500);
  const visible = await p.isVisible('[data-demo]');
  const labels = await p.$$eval('[data-demo] .rc__example', (e) => e.map((x) => x.textContent));
  ok(visible && labels.length === 3 && labels.every((l) => l === 'EXEMPLE'), 'Démo : 3 cartes « EXEMPLE »');
  await p.goto(base + '/');
  ok(!(await p.isVisible('[data-demo]')), 'Sans ?demo=1 : aucun exemple affiché');
  await p.close();
}

// 7. Menu mobile : focus piégé et Échap
{
  const p = await b.newPage({ viewport: { width: 375, height: 812 } });
  await p.goto(base + '/');
  await p.click('[data-menu-open]');
  ok(await p.isVisible('[data-menu]'), 'Menu mobile : ouverture');
  for (let i = 0; i < 12; i++) await p.keyboard.press('Tab');
  ok(await p.evaluate(() => !!document.activeElement?.closest('[data-menu]')), 'Menu mobile : focus piégé');
  await p.keyboard.press('Escape');
  ok(!(await p.isVisible('[data-menu]')) && (await p.evaluate(() => document.activeElement?.matches('[data-menu-open]'))), 'Menu mobile : Échap + retour du focus');
  await p.close();
}

// 8. Pas de défilement horizontal parasite sur mobile
for (const w of [375, 393, 412, 768]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } });
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(over <= 0, `Pas de scroll horizontal à ${w}px`, over > 0 ? `(+${over}px)` : '');
  await p.close();
}

await b.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent.');
process.exit(fails ? 1 : 0);
