// Exercise every question type from several starting points.
import { chromium, devices } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const URL = process.env.URL || 'http://localhost:8080/';
const OUT = process.env.OUT || '/tmp/shots';
const src = await import('./e2e-helpers.mjs');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await browser.newContext({ ...devices['Pixel 7'] });
await ctx.addInitScript(src.MOCK);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const types = new Set(); const shots = new Set(); let total = 0;
for (const unitId of ['p3c', 'xa', 'p4a', 'xf', 'y2r']) {
  await page.goto(URL + '#test');
  await page.evaluate(async (unitId) => {
    const E = await import('./js/engine.js');
    const c = E.buildCourse(); const st = E.newState();
    E.setStart(c, st, c.units.findIndex((u) => u.id === unitId), E.dayNumber());
    st.settings.newPerDay = 60; st.settings.reviewsPerDay = 0;
    localStorage.setItem('readspell.v1', JSON.stringify(st));
  }, unitId);
  await page.reload(); await page.waitForSelector('#go'); await page.click('#go');
  for (let n = 0; n < 120; n++) {
    await page.waitForTimeout(20);
    if (await page.$('#home')) break;
    if (await page.$('.teach')) { const k = 'teach-' + unitId; if (!shots.has(k)) { shots.add(k); await page.screenshot({ path: `${OUT}/t-${k}.png` }); } await page.click('#ok'); continue; }
    const t = await page.evaluate(() => window.__q.type);
    if (!shots.has(t)) { shots.add(t); await page.screenshot({ path: `${OUT}/t-q-${t}.png` }); }
    const wrong = n % 4 === 1;
    await src.answer(page, !wrong, wrong && !shots.has('fb-' + t) ? async () => { shots.add('fb-' + t); await page.screenshot({ path: `${OUT}/t-fb-${t}.png` }); } : null);
    types.add(t); total++;
  }
}
console.log('types exercised:', [...types].sort().join(','), 'answers:', total);
console.log(errors.length ? 'ERRORS: ' + errors.join(' | ') : 'no script errors');
await browser.close();
