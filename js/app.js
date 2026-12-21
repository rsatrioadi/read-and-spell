import { GPCS } from './content.js';
import * as E from './engine.js';
import * as TTS from './speech.js';

const VERSION = '1.4.0';

// Android/Chrome install prompt: keep the event and offer our own button.
let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; document.getElementById('install')?.removeAttribute('hidden'); });
addEventListener('appinstalled', () => { installEvt = null; document.getElementById('install')?.setAttribute('hidden', ''); });
// Running inside the App Store / Google Play build (Capacitor): files are bundled, no service worker needed.
const native = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const standalone = () => native() || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const KEY = 'readspell.v1';
let course = E.buildCourse();
const app = document.getElementById('app');

// ---------- storage ----------
let state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) return { ...E.newState(), ...s, settings: { ...E.newState().settings, ...s.settings } };
  } catch {}
  return E.newState();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
navigator.storage?.persist?.().catch(() => {});

course = E.buildCourse(state.settings.dialect);
TTS.init(state.settings.voice, state.settings.rate, state.settings.dialect);
function setDialect(d) {
  state.settings.dialect = d;
  state.settings.voice = '';
  course = E.buildCourse(d);
  TTS.setDialect(d);
  document.documentElement.lang = d === 'us' ? 'en-US' : 'en-GB';
  save();
}
document.documentElement.lang = state.settings.dialect === 'us' ? 'en-US' : 'en-GB';

// ---------- helpers ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => E.dayNumber();
const $ = (sel) => app.querySelector(sel);
const $$ = (sel) => [...app.querySelectorAll(sel)];
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const STAR = (c = '#ffd23f') => `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="${c}" stroke="#c99d00" stroke-width="1" d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z"/></svg>`;
const sayBtn = (id, label = '', wide = false) => `<button class="say${wide ? ' wide' : ''}" data-say="${esc(id)}" aria-label="Listen ${esc(label)}">${SPEAKER}${wide ? esc(label) : ''}</button>`;
const speakers = {}; // data-say id -> parts
function bindSay() {
  $$('[data-say]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); TTS.say(speakers[b.dataset.say]); }));
}

// Word with sound buttons: dot under one-letter sounds, bar under digraphs,
// matching bars under the two parts of a split digraph.
function soundButtons(word, segs) {
  if (!segs) return esc(word);
  const cls = new Array(word.length).fill(null);
  const group = new Array(word.length).fill(-1);
  segs.forEach((s, n) => {
    const split = s.g.includes('-');
    s.idx.forEach((i) => { group[i] = n; cls[i] = split ? 'split' : s.idx.length > 1 ? 'multi' : ''; });
  });
  let html = '', i = 0;
  while (i < word.length) {
    if (group[i] < 0) { html += esc(word[i++]); continue; }
    let j = i + 1;
    if (cls[i] === 'multi') while (j < word.length && group[j] === group[i]) j++;
    html += `<span class="${cls[i]}">${esc(word.slice(i, j))}</span>`;
    i = j;
  }
  return `<span class="sb">${html}</span>`;
}
function markedWord(m) {
  return esc(m).replace(/\[(.*?)\]/g, '<span class="tricky">$1</span>');
}
function parsedFor(word) {
  const it = [...course.items.values()].find((x) => x.type === 'spell' && x.word === word);
  if (it?.segs) return it.segs;
  return E.parseWord(word, new Set(Object.keys(GPCS)));
}

// ---------- home ----------
function home() {
  TTS.stop();
  if (!state.started) return setup(true);
  E.advance(course, state);
  save();
  const t = today();
  const due = E.buildSession(course, state, t).length;
  const unit = course.units[state.cur];
  const streak = streakDays();
  const doneToday = state.days[t]?.n || 0;
  app.innerHTML = `
  <div class="hero">
    <svg class="deco" viewBox="0 0 200 160" aria-hidden="true">
      <circle cx="150" cy="40" r="34" fill="#ffd23f"/>
      <g font-family="Andika,sans-serif" font-weight="700">
        <rect x="40" y="62" width="58" height="58" rx="14" fill="#fff" transform="rotate(-8 69 91)"/><text x="58" y="106" font-size="44" fill="#23408e" transform="rotate(-8 69 91)">a</text>
        <rect x="104" y="84" width="58" height="58" rx="14" fill="#ff6b4a" transform="rotate(7 133 113)"/><text x="118" y="127" font-size="40" fill="#fff" transform="rotate(7 133 113)">sh</text>
      </g>
    </svg>
    <h1>Read and spell</h1>
    <p>Now learning: <b>${esc(unit.title)}</b><br><span>${esc(unit.stage)}</span></p>
  </div>
  <button class="big" id="go" ${due ? '' : 'disabled'}>${due ? `Start practice <span style="font-weight:400;font-size:18px">(${due})</span>` : 'All done for today'}</button>
  ${due ? '' : '<p class="muted" style="text-align:center;margin-top:10px">Great work. Come back tomorrow for more.</p><button class="big sun" id="extra" style="margin-top:12px">Extra practice</button>'}
  <div class="stats">
    <div class="stat"><b>${streak}</b><span>day streak</span></div>
    <div class="stat"><b>${state.stars || 0}</b><span>stars</span></div>
    <div class="stat"><b>${doneToday}</b><span>done today</span></div>
  </div>
  ${speechWarning()}
  <button class="btn" id="install" style="width:100%;margin-top:4px" ${installEvt && !standalone() ? '' : 'hidden'}>Install app on this device</button>
  <div class="hold"><button id="adult">Grown-ups</button></div>`;
  $('#go')?.addEventListener('click', () => startSession(E.buildSession(course, state, today())));
  $('#extra')?.addEventListener('click', () => startSession(E.extraSession(course, state)));
  $('#adult').addEventListener('click', gate);
  $('#install').addEventListener('click', async () => {
    if (!installEvt) return;
    installEvt.prompt();
    await installEvt.userChoice.catch(() => {});
    installEvt = null;
    $('#install')?.setAttribute('hidden', '');
  });
}

function speechWarning() {
  const s = TTS.status();
  if (s.ok && !s.warn) return '';
  return `<div class="warn" style="font-size:15px">${esc(s.msg)} A grown-up can fix this on the grown-ups page.</div>`;
}

function streakDays() {
  let d = today(), n = 0;
  if (!state.days[d]) d--;
  while (state.days[d]) { n++; d--; }
  return n;
}

// Grown-ups gate: a tap, then a sum a 7-year-old is unlikely to know
// (two-digit times one-digit). Replaces press-and-hold, which Android's
// long-press context menu can interrupt.
function gate() {
  TTS.stop();
  const a = 12 + Math.floor(Math.random() * 8), b = 3 + Math.floor(Math.random() * 6);
  let typed = '';
  app.innerHTML = `
  <div class="top"><h1 class="grow" style="font-size:30px">Grown-ups</h1><button class="x" id="back" aria-label="Back">×</button></div>
  <div class="stage">
    <p class="prompt">What is ${a} × ${b}?</p>
    <div class="answer" id="ans"></div>
    <div class="kb pad">${[[1, 2, 3], [4, 5, 6], [7, 8, 9], ['back', 0, 'enter']].map((r) => `<div>${r.map((k) => `<button data-k="${k}" class="${k === 'enter' ? 'wide go' : k === 'back' ? 'wide' : ''}" aria-label="${k === 'back' ? 'Delete' : k === 'enter' ? 'OK' : k}">${k === 'back' ? '⌫' : k === 'enter' ? 'OK' : k}</button>`).join('')}</div>`).join('')}</div>
  </div>`;
  const draw = () => { $('#ans').innerHTML = `${esc(typed)}<span class="caret"></span>`; };
  const press = (k) => {
    if (k === 'back') typed = typed.slice(0, -1);
    else if (k === 'enter') {
      if (+typed === a * b) return grownups();
      $('#ans').classList.add('no');
      setTimeout(() => { typed = ''; $('#ans')?.classList.remove('no'); if ($('#ans')) draw(); }, 600);
      return;
    } else if (typed.length < 4) typed += k;
    draw();
  };
  $$('.pad button').forEach((btn) => btn.addEventListener('click', () => press(btn.dataset.k)));
  const onKey = (e) => {
    if (!$('.pad')) return removeEventListener('keydown', onKey);
    if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('back'); else if (e.key === 'Enter') press('enter'); else return;
    e.preventDefault();
  };
  addEventListener('keydown', onKey);
  $('#back').addEventListener('click', home);
  draw();
}

// ---------- setup ----------
function setup(first) {
  const stages = E.stageList(course);
  const suggested = stages.find((s) => s.stage === 'Phase 5')?.idx ?? 0;
  app.innerHTML = `
  <div class="top"><h1 class="grow" style="font-size:30px">${first ? 'Welcome' : 'Starting point'}</h1>${first ? '' : '<button class="x" id="back" aria-label="Back">×</button>'}</div>
  <div class="panel">
    <b>English accent and spelling</b>
    <div class="row" style="margin-top:8px" id="dia">${['gb', 'us'].map((d) => `<button class="btn" data-d="${d}" aria-pressed="${(state.settings.dialect || 'gb') === d}" style="flex:1;${(state.settings.dialect || 'gb') === d ? 'background:var(--blue);color:#fff' : ''}">${d === 'gb' ? 'British' : 'American'}</button>`).join('')}</div>
    <p class="muted" style="font-size:14px">Changes the voice and a few spellings (centre or center, favourite or favorite, mum or mom). The lessons follow the UK phonics order either way.</p>
  </div>
  <p>This page is for a grown-up. Choose the accent, then pick where to start. Everything before it is treated as known but still comes back for quick checks, and anything your child gets wrong is practised again.</p>
  <div class="opts" style="margin:14px 0">
    ${stages.map((s) => `<button class="opt" data-idx="${s.idx}" style="font-size:19px;text-align:left">${esc(s.stage)}<span class="muted" style="font-weight:400;font-size:15px;margin-left:auto">${esc(stageHint(s.stage))}</span></button>`).join('')}
  </div>
  <div class="panel">
    <b>Voice check</b>
    <p class="muted" style="font-size:15px">Tap the speaker to hear "ship, chip, three" in <span id="dn">${TTS.dialectName()}</span> English.</p>
    <div class="row">${sayBtn('test', 'test')}<span id="vs" style="font-size:15px"></span></div>
    <p class="muted" style="font-size:14px">Android: Settings, then Text-to-speech, install "English (<span id="rn">${TTS.regionName()}</span>)" so speech works offline. iPhone and iPad have British and American voices built in.</p>
  </div>`;
  speakers.test = ['ship, chip, three'];
  bindSay();
  $('#vs').textContent = TTS.status().msg;
  TTS.onVoices(() => { const el = $('#vs'); if (el) el.textContent = TTS.status().msg; });
  $$('.opt').forEach((b) => {
    if (+b.dataset.idx === suggested && first) b.classList.add('sel');
    b.addEventListener('click', () => {
      const idx = +b.dataset.idx;
      if (!first) { state.items = {}; }
      E.setStart(course, state, idx, today());
      save();
      home();
    });
  });
  $('#back')?.addEventListener('click', grownups);
  bindDialect(() => { $('#dn').textContent = TTS.dialectName(); $('#rn').textContent = TTS.regionName(); $('#vs').textContent = TTS.status().msg; });
}
function bindDialect(after) {
  $$('#dia button').forEach((b) => b.addEventListener('click', () => {
    setDialect(b.dataset.d);
    $$('#dia button').forEach((x) => { const on = x === b; x.setAttribute('aria-pressed', on); x.style.background = on ? 'var(--blue)' : ''; x.style.color = on ? '#fff' : ''; });
    after?.();
    TTS.say(['ship, chip, three']);
  }));
}
function stageHint(s) {
  return { 'Phase 2': 'first letter sounds', 'Phase 3': 'digraphs like sh, ai', 'Phase 4': 'blends like fr, st', 'Phase 5': 'other spellings, a-e', 'Year 2': 'spelling rules', 'Years 3-4': 'prefixes and word list' }[s] || '';
}

// ---------- session ----------
let S = null;
function startSession(ids) {
  if (!ids.length) return home();
  S = { queue: ids.slice(), i: 0, retried: new Set(), marks: [], ok: 0, n: 0, wrongWords: [] };
  next();
}

function dots() {
  return `<div class="dots" aria-hidden="true">${S.queue.map((_, k) => `<i class="${k < S.i ? (S.marks[k] ? 'd' : 'w') : k === S.i ? 'c' : ''}"></i>`).join('')}</div>`;
}
function frame(body) {
  app.innerHTML = `<div class="top"><button class="x" id="quit" aria-label="Stop">×</button>${dots()}</div><div class="stage">${body}</div>`;
  $('#quit').addEventListener('click', () => { S = null; home(); });
}

function next() {
  if (S.i >= S.queue.length) return finish();
  const id = S.queue[S.i];
  const q = E.makeQuestion(course, state, id);
  q.retry = S.retried.has(id) && S.queue.indexOf(id) < S.i;
  const unitKey = 'u:' + q.unit.id;
  if (q.isNew && q.type === 'gpc' && !q.retry) return teachGpc(q);
  if (q.isNew && q.unit.kind !== 'phonics' && !(state.seenUnits || {})[unitKey]) return teachUnit(q, unitKey);
  ask(q);
}

function teachGpc(q) {
  const g = GPCS[q.key];
  const examples = q.unit.items.map((id) => course.items.get(id)).filter((it) => it.type === 'spell' && it.segs?.some((s) => s.key === q.key)).map((it) => ({ w: it.word, segs: it.segs })).slice(0, 4);
  frame(`<div class="teach">
    <span class="label">New sound</span>
    <div class="g">${esc(g.g.replace('-', '_'))}</div>
    <p style="font-size:20px">${g.g.includes('-') ? `Split digraph: the e at the end changes the sound of the ${g.g[0]}.` : `Listen for it in <b>${esc(g.kw)}</b>.`}</p>
    ${sayBtn('kw', g.kw, true)}
    <div class="eg">${examples.map((x, k) => `<button data-say="eg${k}">${soundButtons(x.w, x.segs)}</button>`).join('')}</div>
    <p class="muted" style="font-size:15px">Tap each word. Say the sounds, then blend them.</p>
  </div>
  <button class="big" id="ok">Got it</button>`);
  speakers.kw = [`${g.kw}`];
  examples.forEach((x, k) => (speakers['eg' + k] = [x.w]));
  bindSay();
  TTS.say(['New sound.', g.kw]);
  $('#ok').addEventListener('click', () => ask(q));
}

function teachUnit(q, key) {
  const u = q.unit;
  const text = u.rule || u.why || '';
  const label = u.kind === 'confusion' ? 'English or Indonesian?' : `${u.stage} spelling`;
  frame(`<div class="teach">
    <span class="label">${esc(label)}</span>
    <h1 style="font-size:34px">${esc(u.title)}</h1>
    <p style="font-size:21px">${esc(text)}</p>
    ${sayBtn('rule', 'Read it to me', true)}
  </div>
  <button class="big" id="ok">Let's go</button>`);
  speakers.rule = [u.title, text];
  bindSay();
  $('#ok').addEventListener('click', () => {
    state.seenUnits = { ...(state.seenUnits || {}), [key]: today() };
    save();
    ask(q);
  });
}

function ask(q) {
  if (location.hash === '#test') window.__q = q;
  ({ gpc: askGpc, read: askRead, spell: askSpell, cew: askCew, yn: askYn, dict: askDict, pair: askPair, trap: askTrap })[q.type](q);
}

// ----- tile-style questions -----
function askGpc(q) {
  const where = { first: 'first', middle: 'middle', last: 'last' }[q.pos];
  frame(`<p class="prompt">Which letters make the <u>${where}</u> sound in <b>${esc(q.kw)}</b>?</p>
    <div class="center">${sayBtn('p', q.kw)}</div>
    <div class="tiles">${q.options.map((o) => `<button class="tile${o.length > 2 ? ' small' : ''}" data-v="${esc(o)}">${esc(o.replace('-', '_'))}</button>`).join('')}</div>
    <div id="fb"></div>`);
  speakers.p = [`Which letters make the ${where} sound in`, q.kw, q.kw];
  bindSay();
  TTS.say(speakers.p);
  pickOne(q, '.tile', (v) => v === q.answer, () => `<b>${esc(q.answer.replace('-', '_'))}</b> makes the ${where} sound in ${esc(q.kw)}.`, [q.kw]);
}

function askPair(q) {
  frame(`<p class="prompt">Listen. Which word did you hear?</p>
    <div class="center">${sayBtn('p', 'word')}</div>
    <div class="opts two">${q.options.map((o) => `<button class="opt" data-v="${esc(o)}" style="justify-content:center;font-size:36px">${esc(o)}</button>`).join('')}</div>
    <div id="fb"></div>`);
  speakers.p = [q.say, q.say];
  bindSay();
  TTS.say(speakers.p);
  pickOne(q, '.opt', (v) => v === q.answer, () => `It was <b>${esc(q.answer)}</b>. Listen again: the other word is ${esc(q.options.find((o) => o !== q.answer))}.`, [q.answer, 'not', q.options.find((o) => o !== q.answer)]);
}

function askTrap(q) {
  frame(`<p class="prompt">Which is the English spelling?</p>
    <div class="center">${sayBtn('p', 'word')}</div>
    <div class="opts two">${q.options.map((o) => `<button class="opt" data-v="${esc(o)}" style="justify-content:center;font-size:36px">${esc(o)}</button>`).join('')}</div>
    <div id="fb"></div>`);
  speakers.p = q.sentence ? [q.word, q.sentence] : [q.word, q.word];
  bindSay();
  TTS.say(speakers.p);
  const lang = q.lang === 'nl' ? 'Dutch' : 'Indonesian';
  pickOne(q, '.opt', (v) => v === q.answer, () => `In English it is <b>${esc(q.word)}</b>. <i>${esc(q.wrong)}</i> is the ${lang} way.`, [q.word]);
}

function askYn(q) {
  frame(`<p class="prompt">Read it. Yes or no?</p>
    <div class="sentence">${esc(q.text)}</div>
    <div class="opts two"><button class="opt" data-v="yes" style="justify-content:center;font-size:30px">Yes</button><button class="opt" data-v="no" style="justify-content:center;font-size:30px">No</button></div>
    <div id="fb"></div>`);
  pickOne(q, '.opt', (v) => (v === 'yes') === q.answer, () => `The answer is <b>${q.answer ? 'yes' : 'no'}</b>.`, [q.text]);
}

// Choose one option; marks it, shows feedback.
function pickOne(q, sel, isRight, explain, sayAfter) {
  let done = false;
  $$(sel).forEach((b) => b.addEventListener('click', () => {
    if (done) return;
    done = true;
    const ok = isRight(b.dataset.v);
    b.classList.add(ok ? 'good' : 'bad');
    if (!ok) $$(sel).forEach((x) => { if (isRight(x.dataset.v)) x.classList.add('good'); });
    feedback(q, ok, ok ? '' : explain(), sayAfter);
  }));
}

function askRead(q) {
  frame(`<p class="prompt">Read the word. Then tap to find it.</p>
    <div class="word">${esc(q.word)}</div>
    <div class="opts">${q.options.map((o, k) => `<button class="opt" data-v="${esc(o)}" data-k="${k}"><span class="say" aria-hidden="true">${SPEAKER}</span><span>Option ${k + 1}</span></button>`).join('')}</div>
    <button class="big" id="check" disabled>This one</button>
    <div id="fb"></div>`);
  let chosen = null, done = false;
  $$('.opt').forEach((b) => b.addEventListener('click', () => {
    if (done) return;
    chosen = b;
    $$('.opt').forEach((x) => x.classList.toggle('sel', x === b));
    TTS.say([b.dataset.v]);
    $('#check').disabled = false;
  }));
  $('#check').addEventListener('click', () => {
    if (!chosen || done) return;
    done = true;
    const ok = chosen.dataset.v === q.answer;
    $('#check').remove();
    $$('.opt').forEach((x) => { if (x.dataset.v === q.answer) x.classList.add('good'); else if (x === chosen) x.classList.add('bad'); x.lastElementChild.textContent = x.dataset.v; });
    feedback(q, ok, ok ? '' : `It says <b>${soundButtons(q.word, parsedFor(q.word))}</b>.`, [q.word]);
  });
}

// ----- typing questions -----
const KB = ['qwertyuiop', "asdfghjkl'", 'zxcvbnm'];
function keyboard(withSpace) {
  return `<div class="kb" role="group" aria-label="Keyboard">
    ${KB.map((r, n) => `<div>${[...r].map((c) => `<button data-k="${c}">${c}</button>`).join('')}${n === 2 ? '<button class="wide" data-k="back" aria-label="Delete">⌫</button>' : ''}</div>`).join('')}
    <div>${withSpace ? '<button class="wide" data-k=" " style="flex:4">space</button>' : ''}<button class="wide go" data-k="enter">Check</button></div>
  </div>`;
}
function typing(onEnter, long) {
  let text = '';
  const box = $('#ans');
  const draw = () => { box.innerHTML = `${esc(text)}<span class="caret"></span>`; };
  const press = (k) => {
    if (k === 'back') text = text.slice(0, -1);
    else if (k === 'enter') { if (text.trim()) onEnter(text); return; }
    else if (text.length < (long ? 80 : 24)) text += k;
    draw();
  };
  $$('.kb button').forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
  const onKey = (e) => {
    if (!document.body.contains(box)) return window.removeEventListener('keydown', onKey);
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Backspace') press('back');
    else if (e.key === 'Enter') press('enter');
    else if (/^[a-zA-Z' ]$/.test(e.key) && (long || e.key !== ' ')) press(long ? e.key : e.key.toLowerCase());
    else return;
    e.preventDefault();
  };
  window.addEventListener('keydown', onKey);
  draw();
  return { reset: () => { text = ''; draw(); }, get: () => text };
}

function spellPrompt(q) {
  const parts = ['Spell', q.word];
  if (q.sentence) parts.push(q.sentence, q.word);
  else parts.push(q.word);
  return parts;
}

function askSpell(q) {
  const boxes = q.segs ? `<div class="boxes" id="boxes" hidden>${q.segs.map(() => '<i></i>').join('')}</div>` : '';
  frame(`<p class="prompt">Listen and spell.</p>
    <div class="center">${sayBtn('p', q.word)}${q.segs ? '<button class="btn" id="hint">Sound boxes</button>' : ''}</div>
    ${boxes}
    <div class="answer" id="ans"></div>
    ${keyboard(q.word.includes(' '))}
    <div id="fb"></div>`);
  speakers.p = spellPrompt(q);
  bindSay();
  TTS.say(speakers.p);
  $('#hint')?.addEventListener('click', () => { $('#boxes').hidden = false; $('#hint').remove(); });
  const t = typing((typed) => checkSpellAnswer(q, typed, t));
}

function askCew(q) {
  const review = !q.isNew || q.retry;
  if (review) return askCewWrite(q);
  frame(`<span class="label" style="align-self:center">Tricky word</span>
    <p class="prompt">Look at it. Say it. Notice the tricky part.</p>
    <div class="word">${markedWord(q.marked)}</div>
    <div class="center">${sayBtn('p', q.word)}</div>
    <button class="big" id="cover">Cover it and write it</button>`);
  speakers.p = q.sentence ? [q.word, q.sentence, q.word] : [q.word, q.word];
  bindSay();
  TTS.say(speakers.p);
  $('#cover').addEventListener('click', () => askCewWrite(q));
}
function askCewWrite(q) {
  frame(`<p class="prompt">Write the tricky word.</p>
    <div class="center">${sayBtn('p', q.word)}</div>
    <div class="answer" id="ans"></div>
    ${keyboard(false)}
    <div id="fb"></div>`);
  speakers.p = ['Write', q.word, ...(q.sentence ? [q.sentence, q.word] : [q.word])];
  bindSay();
  TTS.say(speakers.p);
  const t = typing((typed) => checkSpellAnswer(q, typed, t));
}

function checkSpellAnswer(q, typed, t) {
  if ($('#fb').innerHTML) return;
  const ok = E.checkSpelling(q.word, typed);
  $('.kb').remove();
  $('#ans').innerHTML = esc(typed);
  $('#ans').classList.add(ok ? 'yes' : 'no');
  if (ok) return feedback(q, true, '', [q.word]);
  const shown = q.type === 'cew' ? markedWord(q.marked) : soundButtons(q.word, parsedFor(q.word));
  feedback(q, false, `<div class="cmp"><s>${esc(typed)}</s> &nbsp; ${shown}</div>`, [q.word], () => copyIt(q));
}

// After a wrong spelling the child copies the right one before moving on
// (error correction), not scored.
function copyIt(q) {
  const shown = q.type === 'cew' ? markedWord(q.marked) : soundButtons(q.word, parsedFor(q.word));
  frame(`<p class="prompt">Copy it while you look.</p>
    <div class="word" style="font-size:clamp(44px,12vw,80px)">${shown}</div>
    <div class="answer" id="ans"></div>
    ${keyboard(q.word.includes(' '))}`);
  const t = typing((typed) => {
    if (E.checkSpelling(q.word, typed)) { TTS.say(['Well done.']); advanceQ(); }
    else { $('#ans').classList.add('no'); setTimeout(() => { $('#ans')?.classList.remove('no'); t.reset(); }, 700); }
  });
}

function askDict(q) {
  frame(`<p class="prompt">Listen and write the sentence.</p>
    <div class="center">${sayBtn('p', 'sentence')}${sayBtn('slow', 'slowly', true)}</div>
    <div class="answer long" id="ans"></div>
    ${keyboard(true)}
    <div id="fb"></div>`);
  speakers.p = [q.text];
  speakers.slow = q.text.replace(/[.?!]/g, '').split(' ');
  bindSay();
  TTS.say([q.text]);
  typing((typed) => {
    if ($('#fb').innerHTML) return;
    const r = E.checkDictation(q.text, typed);
    $('.kb').remove();
    $('#ans').innerHTML = r.words.map((w) => `<span class="${w.ok ? 'yes' : 'no'}">${esc(w.w)}</span>`).join(' ');
    feedback(q, r.ok, r.ok ? '' : `<p style="font-size:20px">Your sentence: ${esc(typed)}</p><p style="font-size:20px">Red words need practice.</p>`, [q.text]);
  }, true);
}

// ----- feedback and grading -----
const PRAISE = ['Yes!', 'Brilliant!', 'Spot on!', 'Super!', 'Well done!', 'Great reading!'];
function feedback(q, ok, explain, sayAfter, onNext) {
  const first = !q.retry;
  if (first) {
    E.record(state, q.id, ok, today());
    save();
  }
  S.marks[S.i] = ok;
  S.n++;
  if (ok) S.ok++;
  if (!ok && !S.retried.has(q.id)) {
    S.retried.add(q.id);
    S.queue.splice(Math.min(S.i + 4, S.queue.length), 0, q.id);
    S.wrongWords.push(q.word || q.say || q.answer || q.text);
  }
  const msg = ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : 'Nearly!';
  $('#fb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}">
    <div class="msg">${ok ? STAR() : ''}<span class="${ok ? 'yes' : 'no'}">${msg}</span></div>
    ${explain ? `<div class="why">${explain}</div>` : ''}
    <button class="big ${ok ? '' : 'sun'}" id="next">${onNext ? 'Fix it' : 'Next'}</button></div>`;
  $('#fb').scrollIntoView({ behavior: 'smooth', block: 'end' });
  TTS.say(ok ? [msg] : sayAfter);
  $('#next').addEventListener('click', () => (onNext ? onNext() : advanceQ()));
}
function advanceQ() {
  S.i++;
  next();
}

function finish() {
  E.advance(course, state);
  save();
  const pct = S.n ? Math.round((S.ok / S.n) * 100) : 0;
  const stars = S.marks.filter(Boolean).length;
  app.innerHTML = `<div class="stage" style="text-align:center">
    <svg class="starburst" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffd23f" stroke="#c99d00" stroke-width=".6" d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z"/></svg>
    <h1>All done!</h1>
    <p style="font-size:22px">You earned <b>${stars}</b> stars. ${pct >= 80 ? 'Fantastic work.' : 'Keep going, practice makes it stick.'}</p>
    ${S.wrongWords.length ? `<p class="muted">We will practise these again soon:</p><div class="chips" style="justify-content:center">${[...new Set(S.wrongWords)].map((w) => `<span>${esc(w)}</span>`).join('')}</div>` : ''}
    <button class="big" id="home">Back home</button></div>`;
  TTS.say([`All done! You earned ${stars} stars.`]);
  $('#home').addEventListener('click', home);
  S = null;
}

// ---------- grown-ups ----------
function grownups() {
  TTS.stop();
  E.advance(course, state);
  const t = today();
  const last14 = Array.from({ length: 14 }, (_, k) => state.days[t - 13 + k]?.n || 0);
  const max = Math.max(5, ...last14);
  let n7 = 0, ok7 = 0;
  for (let d = t - 6; d <= t; d++) { n7 += state.days[d]?.n || 0; ok7 += state.days[d]?.ok || 0; }
  const met = Object.keys(state.items).length;
  const secure = Object.values(state.items).filter((s) => s.b >= E.SECURE_BOX).length;
  const trouble = Object.entries(state.items).filter(([id, s]) => s.bad > 0 && s.b <= 2 && course.items.has(id)).sort((a, b) => b[1].bad - a[1].bad).slice(0, 16);
  const label = (id) => { const it = course.items.get(id); return it.word || (it.words && it.words.join(' / ')) || (it.key && GPCS[it.key].g) || it.text; };
  const s = TTS.status();
  const voices = TTS.list();
  app.innerHTML = `
  <div class="top"><h1 class="grow" style="font-size:30px">Grown-ups</h1><button class="x" id="back" aria-label="Back">×</button></div>
  <div class="panel">
    <b>Last 14 days</b> <span class="muted" style="font-size:15px">answers per day</span>
    <div class="week">${last14.map((v) => `<i class="${v ? '' : 'z'}" style="height:${Math.max(4, (v / max) * 100)}%" title="${v}"></i>`).join('')}</div>
    <p style="margin-top:10px">This week: <b>${n7}</b> answers, <b>${n7 ? Math.round((ok7 / n7) * 100) : 0}%</b> right first time. Items met: <b>${met}</b> of ${course.items.size}, secure: <b>${secure}</b>.</p>
  </div>
  <div class="panel">
    <b>Needs practice</b>
    <div class="chips" style="margin-top:8px">${trouble.length ? trouble.map(([id, x]) => `<span>${esc(label(id))} ×${x.bad}</span>`).join('') : '<span style="background:var(--okbg)">Nothing yet</span>'}</div>
  </div>
  <div class="panel">
    <b>English accent and spelling</b>
    <div class="row" style="margin-top:8px" id="dia">${['gb', 'us'].map((d) => `<button class="btn" data-d="${d}" aria-pressed="${(state.settings.dialect || 'gb') === d}" style="flex:1;${(state.settings.dialect || 'gb') === d ? 'background:var(--blue);color:#fff' : ''}">${d === 'gb' ? 'British' : 'American'}</button>`).join('')}</div>
    <p class="muted" style="font-size:14px">Changes the voice and a few spellings (centre or center, favourite or favorite, mum or mom). The lessons follow the UK phonics order either way.</p>
  </div>
  <div class="panel">
    <b>Speech</b>
    <p class="${s.ok && !s.warn ? 'okn' : 'warn'}" style="font-size:15px">${esc(s.msg)}</p>
    <label for="voice">Voice</label>
    <select id="voice"><option value="">Automatic (best ${TTS.dialectName()} voice)</option>${voices.map((v) => `<option value="${esc(v.name)}" ${v.name === state.settings.voice ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})${v.localService ? '' : ' online'}</option>`).join('')}</select>
    <label for="rate">Speed: <span id="rv">${state.settings.rate}</span></label>
    <input type="range" id="rate" min="0.6" max="1.1" step="0.05" value="${state.settings.rate}">
    <div class="row" style="margin-top:10px">${sayBtn('test', 'Test', true)}</div>
    <p class="muted" style="font-size:14px">Android: Settings, then Text-to-speech, then install voice data for English (${TTS.regionName()}). iPhone/iPad: Settings, Accessibility, Spoken Content, Voices, English (${state.settings.dialect === 'us' ? 'US' : 'UK'}).</p>
  </div>
  <div class="panel">
    <b>Daily amount</b>
    <label for="np">New items per session</label><input type="number" id="np" min="0" max="15" value="${state.settings.newPerDay}">
    <label for="rp">Review items per session</label><input type="number" id="rp" min="4" max="40" value="${state.settings.reviewsPerDay}">
    <p class="muted" style="font-size:14px">About 10 minutes a day works best. Short daily practice beats long occasional sessions.</p>
  </div>
  <h2>Progress by unit</h2>
  <p class="muted" style="font-size:15px">Green: secure. Light: met. Now learning is in bold.</p>
  <div class="panel">${course.units.map((u, i) => {
    const p = E.unitProgress(course, state, i);
    return `<div class="urow ${i === state.cur ? 'cur' : ''}"><span>${esc(u.stage)}: ${esc(u.title)}</span><div class="bar" title="${p.secure}/${p.total} secure"><i style="width:${(p.seen / p.total) * 100}%"></i><b style="width:${(p.secure / p.total) * 100}%"></b></div></div>`;
  }).join('')}</div>
  <div class="panel">
    <b>Backup</b>
    <p class="muted" style="font-size:15px">Progress is saved on this device only. Copy this code to move it to another device.</p>
    <div class="row"><button class="btn" id="exp">Copy backup code</button><span id="expmsg" style="font-size:15px"></span></div>
    <label for="imp">Restore from code</label><textarea id="imp" placeholder="Paste a backup code here"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn" id="impgo">Restore</button><span id="impmsg" style="font-size:15px"></span></div>
  </div>
  <div class="panel">
    <b>Start again</b>
    <div class="row" style="margin-top:8px"><button class="btn" id="restart">Choose a new starting point</button></div>
    <p class="muted" style="font-size:14px">This clears progress on this device.</p>
  </div>
  <p class="muted" style="font-size:14px;text-align:center">No ads, no accounts, and nothing leaves this device. <a href="privacy.html" style="color:inherit">Privacy policy</a></p>
  <p class="muted" style="font-size:14px;text-align:center" id="off">Version ${VERSION}</p>`;
  speakers.test = ['The quick brown fox jumps over the lazy dog.'];
  bindSay();
  $('#back').addEventListener('click', home);
  bindDialect(() => grownups());
  $('#voice').addEventListener('change', (e) => { state.settings.voice = e.target.value; TTS.setVoice(e.target.value); save(); TTS.say(['Hello. This is my voice.']); });
  $('#rate').addEventListener('input', (e) => { state.settings.rate = +e.target.value; $('#rv').textContent = e.target.value; TTS.setRate(+e.target.value); save(); });
  $('#np').addEventListener('change', (e) => { state.settings.newPerDay = clamp(+e.target.value, 0, 15); save(); });
  $('#rp').addEventListener('change', (e) => { state.settings.reviewsPerDay = clamp(+e.target.value, 4, 40); save(); });
  $('#exp').addEventListener('click', async () => {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    try { await navigator.clipboard.writeText(code); $('#expmsg').textContent = 'Copied.'; }
    catch { $('#imp').value = code; $('#expmsg').textContent = 'Copy it from the box below.'; }
  });
  $('#impgo').addEventListener('click', () => {
    try {
      const s2 = JSON.parse(decodeURIComponent(escape(atob($('#imp').value.trim()))));
      if (s2.v !== 1 || !s2.items) throw new Error();
      state = { ...E.newState(), ...s2 };
      save();
      $('#impmsg').textContent = 'Restored.';
    } catch { $('#impmsg').textContent = 'That code did not work.'; }
  });
  $('#restart').addEventListener('click', () => setup(false));
  offlineStatus();
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));

async function offlineStatus() {
  const el = $('#off');
  if (!el) return;
  let msg = `Version ${VERSION}. `;
  if (native()) msg += 'Works offline.';
  else if (!('serviceWorker' in navigator)) msg += 'Offline mode is not available in this browser.';
  else if (navigator.serviceWorker.controller) msg += 'Ready to use offline.' + (standalone() ? ' Installed.' : ' To install: browser menu, then Add to Home screen or Install app.');
  else msg += 'Open the app once more with internet to finish setting up offline use.';
  el.textContent = msg;
}

// ---------- offline ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !native()) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

home();
