// Tests de bout en bout (navigateur) : node tests/e2e.mjs [base] [photoAvecExif]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [base = 'http://localhost:4321', exifPhoto] = process.argv.slice(2);
const b = await chromium.launch();
let fails = 0;
// Créations en ligne : lues dans Supabase comme au build (le client peut en ajouter depuis l'admin), sinon products.json.
const SB = 'https://qzyqwhrdqgrphjaonqjn.supabase.co';
const ANON = (await import('node:fs')).readFileSync(new URL('../src/config/site.ts', import.meta.url), 'utf8').match(/eyJ[\w.-]+/)[0];
const products = await fetch(`${SB}/rest/v1/products?select=id,name,pieces,price,available,badge&available=eq.true&order=sort_order`, { headers: { apikey: ANON } })
  .then((r) => (r.ok ? r.json() : Promise.reject())).catch(() => createRequire(import.meta.url)('../src/data/products.json').filter((x) => x.available));
const N = products.filter((x) => !/epuise/.test(x.badge || '')).length; // commandables
const NV = products.length; // visibles (épuisés compris)
// Ordre du site : en vedette d'abord. A = première création commandable ; NEXT = celle qui la suit sur la carte.
const siteOrder = [...products.filter((x) => /vedette/.test(x.badge || '')), ...products.filter((x) => !/vedette/.test(x.badge || ''))];
const A = siteOrder.find((x) => !/epuise/.test(x.badge || ''));
const NEXT = siteOrder[(siteOrder.indexOf(A) + 1) % siteOrder.length];
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${label} ${extra}`); if (!cond) fails++; };

// 1. Liens WhatsApp
{
  const p = await b.newPage();
  await p.goto(base + '/');
  const links = await p.$$eval('a[data-track="whatsapp_click"][href^="https://wa.me"]', (as) => as.map((a) => ({ href: a.href, product: a.dataset.product, placement: a.dataset.placement })));
  const decode = (h) => decodeURIComponent(new URL(h).searchParams.get('text'));
  const expected = Object.fromEntries(products.map((x) => [x.id, `Bonjour WITISUSHI, je souhaite commander ${x.pieces} pièces de ${x.name}.`]));
  expected.general = 'Bonjour WITISUSHI, je souhaite passer une commande.';
  for (const l of links) ok(l.href.startsWith('https://wa.me/33679746018?text=') && decode(l.href) === expected[l.product], `WhatsApp ${l.placement}/${l.product}`, `→ « ${decode(l.href)} »`);
  ok(links.filter((l) => l.placement === 'card').length === N, `WhatsApp : ${N} cartes produit`);
  ok(links.filter((l) => l.placement === 'sheet').length === N, `WhatsApp : ${N} fiches produit`);
  for (const pl of ['hero', 'steps', 'floating', 'footer', 'header']) ok(links.some((l) => l.placement === pl), `WhatsApp placement ${pl}`);
  await p.close();
}

// 1 bis. Ma commande : ajout depuis la carte, tiroir (quantités, retrait, total, message), en-tête et bouton flottant
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(base + '/');
  await p.evaluate(() => sessionStorage.removeItem('wt-cart'));
  await p.reload();
  await p.waitForSelector('.ct__row [data-cart-add="crunchy-truite-avocat"]', { state: 'visible' });
  ok(await p.isVisible('.hd__cart') && await p.isHidden('[data-cart-badge]'), 'En-tête : accès « Ma commande », sans compteur quand elle est vide');
  await p.click('.ct__row [data-cart-add="crunchy-truite-avocat"]');
  ok(await p.isVisible('.ct__row [data-cart-inc="crunchy-truite-avocat"]'), 'Carte : « Ajouter à ma commande » devient un sélecteur de quantité');
  await p.click('.ct__row [data-cart-inc="crunchy-truite-avocat"]');
  ok((await p.textContent('.ct__row [data-cart-count="crunchy-truite-avocat"]')) === '2', 'Carte : quantité affichée');
  ok((await p.textContent('[data-cart-badge]')) === '2', 'En-tête : compteur à 2');
  // Ouverture du tiroir depuis l'en-tête
  await p.click('.hd__cart');
  await p.waitForSelector('#cart-drawer[open]');
  ok(await p.isVisible('[data-row="crunchy-truite-avocat"]') && await p.isHidden('[data-row="makis-truite-frite-avocat"]'), 'Tiroir : seules les créations choisies sont listées');
  await p.evaluate(() => { const r = document.querySelector('[data-row="makis-truite-frite-avocat"]'); r.hidden = false; r.querySelector('[data-qty-plus]').click(); });
  const total = await p.textContent('[data-cart-total]');
  ok(total === '335', 'Tiroir : total 2 × 120 + 95 = 335 DH', `→ ${total}`);
  ok((await p.textContent('[data-line-total="crunchy-truite-avocat"]')) === '240', 'Tiroir : sous-total de ligne 240 DH');
  const href = await p.getAttribute('[data-cart-send]', 'href');
  const msg = decodeURIComponent(new URL(href).searchParams.get('text'));
  const expected = 'Bonjour WITISUSHI, je souhaite commander :\n• 2 × Crunchy Truite Avocat (6 pièces)\n• 1 × Makis Truite Frite Avocat (6 pièces)\nTotal : 335 DH.';
  ok(href.startsWith('https://wa.me/33679746018?text=') && msg === expected, 'Tiroir : message WhatsApp inchangé', `→ « ${msg} »`);
  // Retirer une création, puis vider
  await p.click('[data-qty-remove="makis-truite-frite-avocat"]');
  ok(await p.isHidden('[data-row="makis-truite-frite-avocat"]') && (await p.textContent('[data-cart-total]')) === '240', 'Tiroir : « Retirer » enlève la ligne et met à jour le total');
  await p.click('[data-qty-minus="crunchy-truite-avocat"]');
  await p.click('[data-qty-minus="crunchy-truite-avocat"]');
  ok(await p.isVisible('[data-cart-empty]') && (await p.getAttribute('[data-cart-send]', 'aria-disabled')) === 'true' && !(await p.getAttribute('[data-cart-send]', 'href')).startsWith('https://wa.me'),
    'Tiroir vide : message d\'aide, envoi impossible (aucun lien)');
  await p.click('#cart-drawer [data-close-drawer]');
  await p.waitForTimeout(500);
  // Bouton flottant : ouvre « Ma commande » quand elle contient quelque chose
  await p.click(`.ct__row [data-cart-add="${A.id}"]`, { force: true });
  const fl = p.locator('[data-floating-wa]');
  ok((await fl.getAttribute('data-open-drawer')) === 'cart-drawer' && (await fl.textContent()).includes(`${A.price} DH`), 'Bouton flottant : « Ma commande · 160 DH » ouvre le tiroir');
  const sum = await p.textContent('[data-cart-summary]');
  ok(sum.includes('1 création') && sum.includes(`${A.price} DH`), 'Carte : récapitulatif « Voir ma commande »', `→ ${sum}`);
  await p.click(`.ct__row [data-cart-dec="${A.id}"]`, { force: true });
  ok((await fl.getAttribute('href')).startsWith('https://wa.me/') && await p.isHidden('[data-cart-summary]'), 'Commande vide : le bouton flottant redevient le lien WhatsApp général');
  await p.close();
}

// 1 ter. Tiroir d'avis sur ordinateur : la molette fait défiler le formulaire (le smooth scroll ne la bloque pas)
{
  const p = await b.newPage({ viewport: { width: 1440, height: 800 } });
  await p.addInitScript(() => sessionStorage.setItem('wt-intro', '1'));
  await p.goto(base + '/');
  await p.waitForFunction(() => document.documentElement.classList.contains('motion-ready'), null, { timeout: 15000 });
  await p.evaluate(() => document.querySelector('[data-open-drawer="review-drawer"]:not([hidden])').scrollIntoView());
  await p.waitForTimeout(500);
  await p.click('[data-open-drawer="review-drawer"] >> visible=true');
  await p.waitForTimeout(600);
  const box = await p.locator('#review-drawer .drawer__body').boundingBox();
  await p.mouse.move(box.x + 100, box.y + 200);
  for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(80); }
  await p.waitForTimeout(500);
  const visible = await p.locator('#review-drawer button[type=submit]').evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight);
  ok(visible, 'Tiroir d’avis : la molette descend jusqu’au bouton « Envoyer »');
  await p.close();
}

// 2. Formulaire d'avis (drawer) : validation, photo sans EXIF, envoi
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  let sent = null;
  await p.route('**/.netlify/functions/submit-review', async (r) => { sent = JSON.parse(r.request().postData()); await r.fulfill({ status: 201, body: '{"ok":true}' }); });
  // L'intro n'est pas l'objet de ce test : on la considère déjà vue (sinon le clic peut tomber pendant l'animation).
  await p.addInitScript(() => sessionStorage.setItem('wt-intro', '1'));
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
  const hidden = await p.$$eval('[data-reveal], .hx__title .line > span', (els) => els.filter((e) => getComputedStyle(e).opacity === '0' || getComputedStyle(e).clipPath.includes('100%')).length);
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

// 5. Ouverture « manioc → attiéké → sushi » : une fois par session, « Passer » la termine ; hero en diapositives
{
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + '/');
  ok(await p.evaluate(() => document.documentElement.classList.contains('has-intro')), 'Ouverture : jouée à la première visite');
  await p.click('[data-skip-intro]');
  ok(await p.evaluate(() => document.documentElement.classList.contains('intro-done')), 'Ouverture : « Passer » la termine');
  await p.reload();
  ok(!(await p.evaluate(() => document.documentElement.classList.contains('has-intro'))), 'Ouverture : une seule fois par session');
  const n = await p.$$eval('.hx__item:not(.hx__item--all)', (s) => s.length);
  ok(n === N, `Hero : carte express, ${N} créations commandables — ${n}`);
  const order = siteOrder.filter((x) => !/epuise/.test(x.badge || '')); // le bandeau ne montre que les créations commandables
  const names = await p.$$eval('.hx__item-name', (e) => e.map((x) => x.textContent.trim()));
  const prices = await p.$$eval('.hx__item-price', (e) => e.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  ok(names.join('|') === order.map((x) => x.name).join('|'), `Hero : ordre et noms du bandeau → ${names.join(', ')}`);
  ok(prices.every((pr, i) => pr === `${order[i].price} DH`), `Hero : prix du bandeau → ${prices.join(', ')}`);
  const first = order[0].id;
  await p.click(`.hx__item [data-cart-add="${first}"]`);
  ok((await p.textContent(`.ct__row [data-cart-count="${first}"]`)).trim() === '1', 'Hero : « Ajouter » du bandeau met à jour la commande');
  await p.click('.hx__all');
  await p.waitForTimeout(1500);
  const top = await p.evaluate(() => document.querySelector('#menu').getBoundingClientRect().top);
  ok(top >= 0 && top < 200, `Hero : « Toute la carte » mène au menu — ${top | 0}px`);
  await p.close();
}


// 6. Production : ni avis fictifs, ni mode relecture, ni erreurs de formulaire affichées d'office
{
  const p = await b.newPage();
  // L'ouverture animée (WebGL) n'est pas l'objet de ce test ; en rendu logiciel elle peut durer, et masquer le bouton.
  await p.addInitScript(() => sessionStorage.setItem('wt-intro', '1'));
  await p.goto(base + '/?demo=1&draft=1');
  await p.waitForTimeout(600);
  ok(!(await p.$('[data-demo], .rc__example')), 'Aucun avis fictif, même avec ?demo=1');
  ok(!(await p.evaluate(() => document.documentElement.classList.contains('draft-mode'))) && !(await p.isVisible('[data-draft-banner]')), 'Mode relecture inactif sur le site compilé');
  const body = await p.textContent('body');
  ok(!/\[À VALIDER\]|Photo à venir|EXEMPLE|staging/.test(body), 'Aucun marqueur provisoire dans le texte public');
  await p.click('[data-open-drawer="review-drawer"] >> nth=0');
  await p.waitForTimeout(400);
  const errs = await p.$$eval('#review-drawer [role="alert"], #review-drawer .rf__error', (e) => e.filter((x) => x.offsetParent && x.textContent.trim()).length);
  ok(errs === 0, 'Formulaire d\'avis : aucune erreur affichée avant envoi');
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

// 9. Fiche produit : ouverture au clic, ajout, création suivante, Échap + retour du focus
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.click(`#creation-${A.id} .ct__name-btn`);
  await p.waitForTimeout(900);
  ok(await p.evaluate((id) => document.querySelector(`#pd-${id}`).open && !!document.activeElement?.closest(`#pd-${id}`), A.id), 'Fiche produit : ouverture + focus dans la fiche');
  await p.click(`#pd-${A.id} [data-cart-add]`);
  ok((await p.textContent(`#creation-${A.id} [data-cart-count]`)) === '1', 'Fiche produit : ajout répercuté sur la carte');
  await p.click(`#pd-${A.id} .pd__go--next`);
  await p.waitForTimeout(500);
  ok(await p.evaluate(([a, n]) => !document.querySelector(`#pd-${a}`).open && document.querySelector(`#pd-${n}`).open, [A.id, NEXT.id]), 'Fiche produit : création suivante');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(600);
  ok(await p.evaluate((n) => ![...document.querySelectorAll('dialog[data-pd]')].some((d) => d.open) && document.activeElement?.textContent.trim() === n, NEXT.name), 'Fiche produit : Échap + retour du focus');
  await p.close();
}

// 10. Menu digital /menu et signature Meem
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(base + '/menu', { waitUntil: 'networkidle' });
  ok((await p.$$('.mn__item')).length === NV, `Menu digital : ${NV} créations`);
  const wa = await p.$$eval('.mn__item a[href^="https://wa.me"]', (as) => as.length);
  ok(wa === N, 'Menu digital : un lien WhatsApp par création');
  await p.click(`#m-${A.id} [data-cart-add]`);
  ok(await p.isVisible('.mn__cart'), 'Menu digital : barre « Ma commande » après ajout');
  ok((await p.getAttribute('.mn__credit a', 'href')) === 'https://agencemeem.com/', 'Menu digital : signature Meem');
  await p.goto(base + '/menu?c=makis-truite-frite-avocat', { waitUntil: 'networkidle' });
  ok(await p.evaluate(() => document.getElementById('m-makis-truite-frite-avocat').hasAttribute('data-focus')), 'Menu digital : ?c= met la création en avant');
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  ok((await p.getAttribute('.ft__credit a', 'href')) === 'https://agencemeem.com/', 'Site : signature Meem vers agencemeem.com');
  await p.close();
}

await b.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests passent.');
process.exit(fails ? 1 : 0);
