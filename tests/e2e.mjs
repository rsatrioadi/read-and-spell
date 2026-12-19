// End-to-end check in headless Chrome: phone + tablet, a full session, persistence, offline.
import { chromium, devices } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const URL = process.env.URL || 'http://localhost:8080/';
const OUT = process.env.OUT || '/tmp/shots';
import fs from 'fs'; fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, ok, extra = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); };

const MOCK = () => {
  window.__spoken = [];
  const voices = [{ name: 'Google UK English Female', lang: 'en-GB', localService: true, default: false, voiceURI: 'g' }, { name: 'Samantha', lang: 'en-US', localService: true, default: true, voiceURI: 's' }];
  const synth = { speaking: false, paused: false, getVoices: () => voices, cancel() {}, resume() {}, addEventListener() {},
    speak(u) { window.__spoken.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.name }); setTimeout(() => u.onend && u.onend(), 5); } };
  Object.defineProperty(window, 'speechSynthesis', { value: synth });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
};

async function answer(page, correct) {
  const q = await page.evaluate(() => window.__q && { type: __q.type, answer: __q.answer, word: __q.word, text: __q.text, id: __q.id });
  const t = q.type;
  if (t === 'gpc') await page.click(`.tile[data-v="${correct ? q.answer : (await page.$$eval('.tile', (b, a) => b.map((x) => x.dataset.v).find((v) => v !== a), q.answer))}"]`);
  else if (t === 'pair' || t === 'trap') {
    const v = correct ? q.answer : await page.$$eval('.opt', (b, a) => b.map((x) => x.dataset.v).find((v) => v !== a), q.answer);
    await page.click(`.opt[data-v="${v}"]`);
  } else if (t === 'yn') await page.click(`.opt[data-v="${(q.answer === true) === correct ? 'yes' : 'no'}"]`);
  else if (t === 'read') {
    const v = correct ? q.answer : await page.$$eval('.opt', (b, a) => b.map((x) => x.dataset.v).find((v) => v !== a), q.answer);
    await page.click(`.opt[data-v="${v}"]`); await page.click('#check');
  } else if (t === 'spell' || t === 'cew' || t === 'dict') {
    if (await page.$('#cover')) await page.click('#cover');
    const target = t === 'dict' ? q.text.toLowerCase().replace(/[^a-z' ]/g, '') : q.word.toLowerCase();
    const typed = correct ? target : target.slice(0, -1) + (target.endsWith('z') ? 'x' : 'z');
    for (const ch of typed) await page.click(`.kb button[data-k="${ch === ' ' ? ' ' : ch}"]`);
    await page.click('.kb button[data-k="enter"]');
    if (!correct) {
      await page.click('#next'); // Fix it -> copy
      for (const ch of target) await page.click(`.kb button[data-k="${ch}"]`);
      await page.click('.kb button[data-k="enter"]');
      return t;
    }
  }
  await page.click('#next');
  return t;
}

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const [label, dev] of [['phone', devices['Pixel 7']], ['tablet', devices['iPad (gen 7)']]]) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'allow' });
  await ctx.addInitScript(MOCK);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL + '#test');
  await page.waitForSelector('.opt');
  await page.screenshot({ path: `${OUT}/${label}-0-setup.png` });
  check(`${label}: setup screen shows stages`, (await page.$$('.opt')).length >= 6);
  await page.click('.opt[data-idx="0"]');
  await page.waitForSelector('#go');
  await page.screenshot({ path: `${OUT}/${label}-1-home.png` });
  await page.click('#go');
  const seen = new Set();
  let n = 0, shots = new Set();
  while (n < 60) {
    await page.waitForTimeout(30);
    if (await page.$('#home')) break;
    if (await page.$('.teach')) { if (!shots.has('teach')) { shots.add('teach'); await page.screenshot({ path: `${OUT}/${label}-teach.png` }); } await page.click('#ok'); continue; }
    const t = await page.evaluate(() => window.__q && window.__q.type);
    if (!shots.has(t)) { shots.add(t); await page.screenshot({ path: `${OUT}/${label}-q-${t}.png` }); }
    seen.add(await answer(page, n % 5 !== 3));
    n++;
  }
  await page.screenshot({ path: `${OUT}/${label}-2-done.png` });
  check(`${label}: session completes`, !!(await page.$('#home')), `(${n} answers, types: ${[...seen].join(',')})`);
  const spoken = await page.evaluate(() => window.__spoken);
  check(`${label}: speech used a British voice`, spoken.length > 5 && spoken.every((s) => s.voice === 'Google UK English Female'), `(${spoken.length} utterances)`);
  const st1 = await page.evaluate(() => JSON.parse(localStorage.getItem('readspell.v1')));
  await page.reload();
  await page.waitForSelector('.stats');
  const stars = await page.textContent('.stat b:nth-of-type(1)');
  const st2 = await page.evaluate(() => JSON.parse(localStorage.getItem('readspell.v1')));
  check(`${label}: progress persists across reload`, Object.keys(st2.items).length === Object.keys(st1.items).length && Object.keys(st2.items).length > 5 && st2.stars > 0);
  // no horizontal scroll
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  check(`${label}: no sideways scrolling`, !wide);
  // grown-ups (hold)
  await page.click('#adult');
  const sum = await page.textContent('.prompt'); const [x, y] = sum.match(/\d+/g).map(Number);
  await page.click('.pad button[data-k="1"]'); await page.click('.pad button[data-k="enter"]'); // wrong answer first
  await page.waitForTimeout(700);
  check(`${label}: wrong sum keeps the gate shut`, !(await page.$('.week')));
  for (const d of String(x * y)) await page.click(`.pad button[data-k="${d}"]`);
  await page.click('.pad button[data-k="enter"]');
  await page.waitForSelector('.week');
  await page.screenshot({ path: `${OUT}/${label}-3-grownups.png`, fullPage: true });
  check(`${label}: grown-ups page opens with progress`, (await page.$$('.urow')).length === 55);
  // offline
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await page.waitForSelector('.stats');
  const controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
  await ctx.setOffline(true);
  await page.reload();
  const okOffline = await page.waitForSelector('.stats', { timeout: 5000 }).then(() => true).catch(() => false);
  check(`${label}: works offline after first visit`, controlled && okOffline);
  await page.click('#go').catch(() => page.click('#extra'));
  const offlineQ = await page.waitForSelector('.stage', { timeout: 3000 }).then(() => true).catch(() => false);
  check(`${label}: practice runs offline`, offlineQ);
  const fontOk = await page.evaluate(() => document.fonts.check('700 20px Andika'));
  check(`${label}: bundled font loads offline`, fontOk);
  await ctx.setOffline(false);
  check(`${label}: no script errors`, errors.length === 0, errors.join(' | '));
  await ctx.close();
}
await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
