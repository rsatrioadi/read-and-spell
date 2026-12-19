// Installability check with Chrome's own logic (CDP Page.getInstallabilityErrors).
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const URL = process.env.URL || 'http://localhost:8090/read-and-spell/';
const res = []; const check = (n, ok, x = '') => { res.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${n} ${x}`); };
import os from 'os'; import fs from 'fs';
const dir = fs.mkdtempSync(os.tmpdir() + '/pwa-');
// persistent profile: normal contexts are incognito, where Chrome never offers install
const ctx = await chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' });
const p = ctx.pages()[0] || await ctx.newPage();
const bad = [];
p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
await p.goto(URL); await p.waitForSelector('.opt');
await p.evaluate(() => navigator.serviceWorker.ready);
await p.reload(); await p.waitForSelector('.opt');
const cdp = await ctx.newCDPSession(p);
const man = await cdp.send('Page.getAppManifest');
check('manifest found and parses without errors', !!man.url && man.errors.length === 0, man.url + ' ' + JSON.stringify(man.errors));
const m = JSON.parse(man.data);
check('name/short_name, start_url, display standalone', !!(m.name && m.short_name && m.start_url && m.display === 'standalone'));
const sizes = m.icons.map((i) => i.sizes + ':' + i.purpose);
check('192 and 512 icons, separate maskable', ['192x192:any', '512x512:any', '192x192:maskable', '512x512:maskable'].every((s) => sizes.includes(s)));
for (const u of [...m.icons.map((i) => i.src), ...m.screenshots.map((s) => s.src)]) {
  const ok = await p.evaluate(async (h) => (await fetch(h, { cache: 'no-store' })).ok, new globalThis.URL(u, man.url).href);
  check(`${u} loads`, ok);
}
const inst = await cdp.send('Page.getInstallabilityErrors');
check('Chrome reports no installability errors', inst.installabilityErrors.length === 0, JSON.stringify(inst.installabilityErrors));
const ctl = await p.evaluate(() => !!navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL);
check('service worker with fetch handler controls the page', !!ctl, String(ctl));
const scope = await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).scope);
check('scope is the app folder', scope === URL, scope);
await ctx.setOffline(true); await p.reload();
check('starts offline', await p.waitForSelector('.opt', { timeout: 5000 }).then(() => true).catch(() => false));
await ctx.setOffline(false);
check('no 404s', bad.length === 0, bad.join(', '));
await ctx.close();
console.log(`${res.filter(Boolean).length}/${res.length} checks passed`); process.exit(res.every(Boolean) ? 0 : 1);
