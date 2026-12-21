// Store screenshots at the exact sizes App Store Connect and Google Play take.
// Run against a local server of the repository root:
//   npx http-server -p 8080 . &   then   node store/screenshots.mjs
// Uses Google Chrome (CHROME env var, default /usr/bin/google-chrome).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { MOCK, answer } from '../tests/e2e-helpers.mjs';

const BASE = process.env.URL || 'http://localhost:8080/';
const OUT = process.env.OUT || 'store/screenshots';
const here = path.dirname(new URL(import.meta.url).pathname);

// name: [css width, css height, scale] -> pixels = css * scale
const TARGETS = {
  'ios-iphone-6.9': [440, 956, 3],   // 1320 x 2868 (iPhone 16/17 Pro Max class)
  'ios-iphone-6.1': [402, 874, 3],   // 1206 x 2622 (required "medium Dynamic Island" set)
  'ios-ipad-13': [1032, 1376, 2],    // 2064 x 2752 (required for iPad)
  'play-phone': [360, 640, 3],       // 1080 x 1920
  'play-tablet-10': [800, 1280, 2],  // 1600 x 2560
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
for (const [name, [w, h, s]] of Object.entries(TARGETS)) {
  const dir = path.join(OUT, name);
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s, isMobile: !name.includes('ipad') && !name.includes('tablet'), hasTouch: true, colorScheme: 'light', serviceWorkers: 'block' });
  await ctx.addInitScript(MOCK);
  const page = await ctx.newPage();
  const shot = (n) => page.screenshot({ path: path.join(dir, `${n}.png`) });
  await page.goto(BASE + '#test');
  await page.waitForSelector('.opt');
  await page.click('.opt[data-idx="0"]');          // start at the beginning
  await page.waitForSelector('#go');
  // One session first so the home screen shows stars and progress.
  await page.click('#go');
  for (let n = 0; n < 80 && !(await page.$('#home')); n++) {
    await page.waitForTimeout(20);
    if (await page.$('.teach')) { await page.click('#ok'); continue; }
    await answer(page, true);
  }
  await page.click('#home').catch(() => {});
  await page.waitForSelector('.stats');
  await shot('1-home');
  // Second session: keep the first new-sound card and the first of each question type.
  await page.click('#go').catch(() => page.click('#extra'));
  const want = ['teach', 'gpc', 'read', 'spell', 'yn', 'pair'];
  const got = new Set();
  for (let n = 0; n < 80 && !(await page.$('#home')) && got.size < want.length; n++) {
    await page.waitForTimeout(40);
    if (await page.$('.teach')) {
      if (!got.has('teach')) { got.add('teach'); await shot(`${2 + want.indexOf('teach')}-teach`); }
      await page.click('#ok'); continue;
    }
    const t = await page.evaluate(() => window.__q && window.__q.type);
    if (want.includes(t) && !got.has(t)) { got.add(t); await shot(`${2 + want.indexOf(t)}-${t}`); }
    await answer(page, true);
  }
  console.log(name, 'captured', [...got].join(', ') || 'nothing beyond home');
  await ctx.close();
}

// Google Play feature graphic, 1024 x 500.
const fg = await browser.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
await fg.goto('file://' + path.join(here, 'feature-graphic.html'));
await fg.evaluate(() => document.fonts.ready);
await fg.screenshot({ path: path.join(OUT, 'play-feature-graphic.png') });
await browser.close();
console.log('done:', OUT);
