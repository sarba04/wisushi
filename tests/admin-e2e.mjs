// Test réel du back office contre Supabase (compte admin de test temporaire).
// Prérequis : un avis « Test A. » en attente (voir supabase/admin.sql) et un compte admin.
// Lancer : ADMIN_EMAIL=… ADMIN_PASSWORD=… NODE_USE_ENV_PROXY=1 node tests/admin-e2e.mjs (aperçu sur :4321)
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const S = process.env.SHOTS || '/tmp';
const env = Object.fromEntries(fs.readFileSync('/home/user/wisushi/.env', 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const URL_ = env.PUBLIC_SUPABASE_URL, ANON = env.PUBLIC_SUPABASE_ANON_KEY;
const EMAIL = process.env.ADMIN_EMAIL, PW = process.env.ADMIN_PASSWORD;
let fails = 0;
const ok = (c, m, x = '') => { console.log(`${c ? 'PASS' : 'FAIL'} ${m} ${x}`); if (!c) fails++; };
const anon = (path, init = {}) => fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });

const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true });
const p = await ctx.newPage();
p.on('dialog', (d) => d.accept());
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await p.goto('http://localhost:4321/admin');
await p.waitForSelector('[data-screen="login"]:not([hidden])');
ok(true, 'Écran de connexion affiché');
await p.screenshot({ path: `${S}/adm-login.png` });

await p.fill('[data-login] [name=email]', EMAIL);
await p.fill('[data-login] [name=password]', 'mauvais-mot-de-passe');
await p.click('[data-login] button[type=submit]');
await p.waitForFunction(() => document.querySelector('[data-login] [data-err]').textContent.length > 0);
ok((await p.textContent('[data-login] [data-err]')).includes('incorrect'), 'Mauvais mot de passe refusé');

await p.fill('[data-login] [name=password]', PW);
await p.click('[data-login] button[type=submit]');
await p.waitForSelector('[data-screen="app"]:not([hidden])', { timeout: 15000 });
await p.waitForSelector('.rcard');
ok(true, 'Connexion admin → back office');
await p.waitForFunction(() => document.querySelector('[data-count-pending]').textContent !== '');
ok((await p.textContent('[data-count-pending]')) === '1', 'Badge : 1 avis en attente');
ok((await p.textContent('.rcard [data-r-name]')) === 'Test A.', 'Avis en attente affiché');
ok((await p.textContent('.rcard [data-r-product]')).includes('Crunchy Truite Avocat'), 'Nom de la création affiché');
await p.screenshot({ path: `${S}/adm-avis.png`, fullPage: true });

// Publier
await p.click('.rcard >> text=Publier');
await p.waitForFunction(() => !document.querySelector('.rcard'));
let pub = await (await anon('reviews?select=display_name,status&display_name=eq.Test%20A.')).json();
ok(pub.length === 1 && pub[0].status === 'approved', 'Publié → visible par le public (anon)');

// Retirer
await p.click('[data-filter="approved"]');
await p.waitForSelector('.rcard');
await p.click('.rcard >> text=Retirer du site');
await p.waitForFunction(() => !document.querySelector('.rcard'));
pub = await (await anon('reviews?select=display_name&display_name=eq.Test%20A.')).json();
ok(pub.length === 0, 'Retiré → invisible pour le public');

// Supprimer
await p.click('[data-filter="rejected"]');
await p.waitForSelector('.rcard');
await p.locator('.rcard .abtn--danger').click();
await p.waitForFunction(() => !document.querySelector('.rcard'));
ok(await p.isVisible('[data-rempty]'), 'Supprimé → liste vide');

// Sécurité : le public ne peut ni modifier un produit ni lire les avis en attente
const hack = await anon('products?id=eq.makis-truite-frite-avocat', { method: 'PATCH', body: JSON.stringify({ price: 1 }), headers: { Prefer: 'return=representation' } });
const hackRows = hack.ok ? await hack.json() : [];
ok(!hack.ok || hackRows.length === 0, 'Public : modification de prix refusée', `(HTTP ${hack.status})`);
const ins = await anon('reviews', { method: 'POST', body: JSON.stringify({ rating: 5, display_name: 'Pirate X.', comment: 'tentative de publication directe sans modération', consent: true, status: 'approved' }) });
ok(!ins.ok, 'Public : impossible de publier un avis directement', `(HTTP ${ins.status})`);

// Carte : prix
await p.click('[data-tab="menu"]');
await p.waitForSelector('.pcard');
const card4 = p.locator('.pcard').nth(3);
await card4.locator('[name=price]').fill('99');
await card4.locator('[data-p-save]').click();
await p.waitForFunction(() => document.querySelectorAll('.pcard')[3].querySelector('[data-p-state]').textContent === 'Enregistré.');
let row = await (await anon('products?select=price&id=eq.makis-truite-frite-avocat')).json();
ok(row[0].price === 99, 'Prix modifié et enregistré (95 → 99)');
ok((await p.textContent('[data-pub-state]')).includes('pas encore en ligne'), 'Rappel « pas encore en ligne »');
await card4.locator('[name=price]').fill('95');
await card4.locator('[data-p-save]').click();
await p.waitForTimeout(1500);
row = await (await anon('products?select=price&id=eq.makis-truite-frite-avocat')).json();
ok(row[0].price === 95, 'Prix remis à 95');

// Photo : envoi puis retrait (sur la création II, puis remise à l'état initial)
const card2 = p.locator('.pcard').nth(1);
await card2.locator('details summary').click();
await card2.locator('[data-p-file]').setInputFiles('/home/user/wisushi/public/assets/products/sushi-02-1280.webp');
await p.waitForFunction(() => document.querySelectorAll('.pcard')[1].querySelector('[data-p-photo] img'), null, { timeout: 30000 });
row = await (await anon('products?select=image&id=eq.crunchy-thon-avocat')).json();
const img = row[0].image;
ok(img.includes('/product-photos/'), 'Photo envoyée dans Supabase Storage');
const sizes = await Promise.all([480, 800, 1280].map((w) => fetch(`${img}-${w}.webp`).then((r) => r.ok && r.headers.get('content-type'))));
ok(sizes.every((t) => t === 'image/webp'), '3 tailles WebP disponibles publiquement', JSON.stringify(sizes));
await p.screenshot({ path: `${S}/adm-carte.png`, fullPage: true });
await card2.locator('[data-p-photo-remove]').click();
await p.waitForFunction(() => document.querySelectorAll('.pcard')[1].querySelector('[data-p-photo] span'));
await p.waitForTimeout(800);
row = await (await anon('products?select=image&id=eq.crunchy-thon-avocat')).json();
const gone = await fetch(`${img}-480.webp`).then((r) => r.status);
ok(row[0].image === '', 'Photo retirée', `(fichier : HTTP ${gone}, le CDN peut garder une copie quelques minutes)`);

// Nouvelle création puis suppression
await p.click('[data-padd]');
const last = p.locator('.pcard').last();
await last.locator('[name=name]').fill('Création Test Éphémère');
await last.locator('[name=price]').fill('130');
await last.locator('[data-p-save]').click();
await p.waitForTimeout(1500);
row = await (await anon('products?select=id,price&id=eq.creation-test-ephemere')).json();
ok(row.length === 1 && row[0].price === 130, 'Nouvelle création enregistrée (id lisible)', row[0]?.id ?? '');
await last.locator('[data-p-delete]').click();
await p.waitForTimeout(1500);
row = await (await anon('products?select=id&id=eq.creation-test-ephemere')).json();
ok(row.length === 0, 'Création supprimée');

// Publier (pas de fonction Netlify en local : message d'échec propre)
await p.click('[data-publish]');
await p.waitForFunction(() => /échoué|configurée|1 à 2/.test(document.querySelector('[data-pub-state]').textContent));
ok(true, 'Bouton Publier : réponse affichée', `→ ${await p.textContent('[data-pub-state]')}`);

// Partage
await p.click('[data-tab="share"]');
ok((await p.textContent('[data-share-msg]')).includes('/avis'), 'Message WhatsApp avec le lien /avis');
await p.screenshot({ path: `${S}/adm-partage.png`, fullPage: true });

// Déconnexion
await p.click('[data-logout]');
await p.waitForSelector('[data-screen="login"]:not([hidden])');
ok(await p.evaluate(() => !localStorage.getItem('wt-admin-session')), 'Déconnexion : session effacée');

// Desktop
const d = await b.newPage({ viewport: { width: 1440, height: 900 } });
await d.goto('http://localhost:4321/admin');
await d.fill('[data-login] [name=email]', EMAIL);
await d.fill('[data-login] [name=password]', PW);
await d.click('[data-login] button[type=submit]');
await d.waitForSelector('[data-screen="app"]:not([hidden])');
await d.click('[data-tab="menu"]');
await d.waitForSelector('.pcard');
await d.screenshot({ path: `${S}/adm-carte-1440.png`, fullPage: true });
await b.close();
console.log(fails ? `${fails} échec(s)` : 'Back office : tous les tests passent.');
process.exit(fails ? 1 : 0);
