import { chromium, devices } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { MOCK } from './e2e-helpers.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const c = await b.newContext({ ...devices['Pixel 7'] }); await c.addInitScript(MOCK);
const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://localhost:8080/#test'); await p.waitForSelector('#dia');
await p.click('#dia button[data-d="us"]');
const last = await p.evaluate(() => __spoken.at(-1));
console.log('setup US voice:', last.voice, last.lang, '| label:', await p.textContent('#dn'));
await p.screenshot({ path: '/tmp/dia-setup.png', fullPage: true });
await p.click('.opt[data-idx="0"]'); await p.waitForSelector('#go');
const st = await p.evaluate(() => JSON.parse(localStorage.getItem('readspell.v1')).settings.dialect);
console.log('saved dialect:', st);
await p.reload(); await p.waitForSelector('#go'); await p.click('#go');
for (let k = 0; k < 3; k++) { if (await p.$('.teach')) { await p.click('#ok'); } }
await p.waitForTimeout(100);
const v2 = await p.evaluate(() => __spoken.at(-1));
console.log('after reload voice:', v2.voice, '| html lang:', await p.evaluate(() => document.documentElement.lang));
// grown-ups switch back to GB
await p.click('#quit'); await p.click('#adult'); const [x, y] = (await p.textContent('.prompt')).match(/\d+/g).map(Number);
for (const d of String(x * y)) await p.click(`.pad button[data-k="${d}"]`); await p.click('.pad button[data-k="enter"]');
await p.waitForSelector('#dia'); await p.click('#dia button[data-d="gb"]'); await p.waitForTimeout(200);
console.log('grown-ups GB voice:', (await p.evaluate(() => __spoken.at(-1))).voice, '| option text:', await p.textContent('#voice option'));
console.log(errs.length ? 'ERRORS ' + errs.join('|') : 'no script errors');
await b.close();
