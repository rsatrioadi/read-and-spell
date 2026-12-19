// Pure logic: course building, word parsing, spaced review scheduling and
// question generation. No DOM here, so it can be tested in Node.
import { GPCS, UNITS, RULE_UNITS, CONFUSION_UNITS, CEW_LISTS, SENTENCES, US_SPELLING } from './content.js';

// ---------- words and graphemes ----------

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const plain = (w) => w.replace(/[[\]]/g, '');

// Split a word into graphemes using only the GPC keys in `allowed`.
// Handles split digraphs (a-e in cake) and doubled consonants (mm in hammer).
// Returns [{g, key, idx:[letter indexes]}] or null if the word is not decodable.
export function parseWord(word, allowed) {
  const w = word.toLowerCase();
  const keys = [...allowed].filter((k) => GPCS[k]);
  const byText = new Map();
  for (const k of keys) {
    const g = GPCS[k].g;
    if (!g.includes('-') && !byText.has(g)) byText.set(g, k);
  }
  const texts = [...byText.keys()].sort((a, b) => b.length - a.length);
  const split = keys.filter((k) => GPCS[k].g.includes('-'));
  const used = new Array(w.length).fill(false);
  const out = [];
  function go(i) {
    while (i < w.length && used[i]) i++;
    if (i >= w.length) return true;
    if (!/[a-z]/.test(w[i])) return go(i + 1); // apostrophes, spaces
    // split digraph: vowel + one consonant grapheme + e
    if (VOWELS.has(w[i])) {
      for (const k of split) {
        if (GPCS[k].g[0] !== w[i]) continue;
        for (const len of [2, 1]) {
          const e = i + 1 + len;
          if (w[e] === 'e' && (e === w.length - 1 || w.slice(e + 1) === 's') && !used[e] && byText.has(w.slice(i + 1, e)) && !VOWELS.has(w[i + 1])) {
            used[e] = true;
            out.push({ g: GPCS[k].g, key: k, idx: [i, e] });
            if (go(i + 1)) return true;
            out.pop();
            used[e] = false;
          }
        }
      }
    }
    // doubled consonant counts as one grapheme (L&S: "two letters, one sound")
    if (!VOWELS.has(w[i]) && w[i + 1] === w[i] && byText.has(w[i]) && !byText.has(w[i] + w[i])) {
      out.push({ g: w[i] + w[i], key: byText.get(w[i]), idx: [i, i + 1] });
      if (go(i + 2)) return true;
      out.pop();
    }
    for (const t of texts) {
      if (w.startsWith(t, i) && !used.slice(i, i + t.length).some(Boolean)) {
        out.push({ g: t, key: byText.get(t), idx: range(i, t.length) });
        if (go(i + t.length)) return true;
        out.pop();
      }
    }
    return false;
  }
  return go(0) ? out.slice() : null;
}
const range = (s, n) => Array.from({ length: n }, (_, k) => s + k);

// ---------- course ----------

export function buildCourse(dialect = 'gb') {
  const v = (w) => (dialect === 'us' && US_SPELLING[w]) || w;
  const order = [];
  for (const u of UNITS) {
    order.push({ ...u, kind: 'phonics' });
    for (const c of CONFUSION_UNITS) if (c.after === u.id) order.push({ ...c, kind: 'confusion', stage: 'English vs Indonesian' });
  }
  for (const u of RULE_UNITS) order.push({ ...u, kind: 'rule' });

  const items = new Map();
  const taught = new Set();
  const add = (unit, it) => {
    if (items.has(it.id)) return;
    it.unit = unit.idx;
    items.set(it.id, it);
    unit.items.push(it.id);
  };
  order.forEach((u, idx) => {
    u.idx = idx;
    u.items = [];
    if (u.kind === 'phonics') {
      u.gpcs.forEach((k) => taught.add(k));
      u.taught = new Set(taught);
      for (const k of u.gpcs) add(u, { id: 'gpc:' + k, type: 'gpc', key: k });
      const cew = [...u.cew];
      u.words.forEach((w, n) => {
        add(u, { id: 'read:' + w, type: 'read', word: v(w) });
        add(u, { id: 'spell:' + w, type: 'spell', word: v(w), segs: parseWord(v(w), u.taught) });
        if (n % 3 === 2 && cew.length) { const c = cew.shift(); add(u, { id: 'cew:' + plain(c), type: 'cew', word: v(plain(c)), marked: v(plain(c)) === plain(c) ? c : v(plain(c)) }); }
      });
      for (const c of cew) add(u, { id: 'cew:' + plain(c), type: 'cew', word: v(plain(c)), marked: v(plain(c)) === plain(c) ? c : v(plain(c)) });
      for (const [text, ans] of u.yn || []) add(u, { id: 'yn:' + text, type: 'yn', text, answer: ans });
      for (const text of u.dict || []) add(u, { id: 'dict:' + text, type: 'dict', text });
    } else if (u.kind === 'rule') {
      u.taught = new Set(taught);
      const cew = [...u.cew];
      u.words.forEach((w, n) => {
        add(u, { id: 'spell:' + w, type: 'spell', word: v(w), segs: null });
        if (n % 2 === 1 && cew.length) { const c = cew.shift(); add(u, { id: 'cew:' + plain(c), type: 'cew', word: v(plain(c)), marked: v(plain(c)) === plain(c) ? c : v(plain(c)) }); }
      });
      for (const c of cew) add(u, { id: 'cew:' + plain(c), type: 'cew', word: v(plain(c)), marked: v(plain(c)) === plain(c) ? c : v(plain(c)) });
    } else {
      u.taught = new Set(taught);
      const pairs = u.pairs || [], traps = u.traps || [];
      const n = Math.max(pairs.length, traps.length);
      for (let k = 0; k < n; k++) {
        if (pairs[k]) add(u, { id: 'pair:' + pairs[k].join('|'), type: 'pair', words: pairs[k] });
        if (traps[k]) add(u, { id: 'trap:' + traps[k][0], type: 'trap', word: traps[k][0], wrong: traps[k][1], lang: traps[k][2] });
      }
    }
  });
  return { units: order, items, dialect };
}

export const isCapital = (w) => /^[A-Z]/.test(w) && w !== w.toUpperCase();

// ---------- dates ----------

export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
}

// ---------- state and scheduling ----------
// Leitner boxes 1..6. Box 6 is "secure" but still comes back every 30 days so
// passed topics keep being strengthened. Spacing matters more than the exact
// expansion (Latimier, Peyre & Ramus 2021), so intervals are simple.
export const INTERVALS = [0, 1, 2, 4, 8, 16, 30];
export const SECURE_BOX = 4; // counts as "passed" for unit progress

export function newState() {
  return { v: 1, items: {}, cur: 0, days: {}, stars: 0, settings: { newPerDay: 6, reviewsPerDay: 14, rate: 0.85, voice: '', dialect: 'gb' }, started: false };
}

export function record(state, id, correct, today) {
  const s = state.items[id] || (state.items[id] = { b: 0, due: today, ok: 0, bad: 0 });
  if (correct) {
    s.b = s.b === 0 ? 2 : Math.min(s.b + 1, 6);
    s.ok++;
    state.stars = (state.stars || 0) + 1;
  } else {
    s.b = 1;
    s.bad++;
  }
  s.due = today + INTERVALS[s.b];
  s.last = today;
  const d = state.days[today] || (state.days[today] = { n: 0, ok: 0 });
  d.n++;
  if (correct) d.ok++;
  return s;
}

export function unitProgress(course, state, idx) {
  const ids = course.units[idx].items;
  let seen = 0, ok = 0, secure = 0;
  for (const id of ids) {
    const s = state.items[id];
    if (!s) continue;
    seen++;
    if (s.b >= 2) ok++;
    if (s.b >= SECURE_BOX) secure++;
  }
  return { total: ids.length, seen, ok, secure };
}

// Move on when every item in the current unit has been met and at least 80%
// were answered correctly last time (mastery-based pace).
export function advance(course, state) {
  while (state.cur < course.units.length - 1) {
    const p = unitProgress(course, state, state.cur);
    if (p.seen === p.total && p.ok >= Math.ceil(p.total * 0.8)) state.cur++;
    else break;
  }
}

export function setStart(course, state, unitIdx, today) {
  let k = 0;
  for (const u of course.units.slice(0, unitIdx)) {
    for (const id of u.items) {
      if (!state.items[id]) state.items[id] = { b: 3, due: today + 1 + (k++ % 21), ok: 0, bad: 0, seeded: true };
    }
  }
  state.cur = unitIdx;
  state.started = true;
}

export function nextNew(course, state, n) {
  const out = [];
  for (let u = 0; u <= state.cur && out.length < n; u++) {
    for (const id of course.units[u].items) {
      if (!state.items[id]) out.push(id);
      if (out.length >= n) break;
    }
  }
  return out;
}

export function buildSession(course, state, today, rng = Math.random) {
  advance(course, state);
  const { newPerDay, reviewsPerDay } = state.settings;
  const due = Object.entries(state.items)
    .filter(([id, s]) => s.due <= today && course.items.has(id))
    .sort((a, b) => a[1].due - b[1].due || a[1].b - b[1].b || (rng() - 0.5))
    .slice(0, reviewsPerDay)
    .map(([id]) => id);
  const fresh = nextNew(course, state, newPerDay);
  // reviews are shuffled (interleaving); new items keep their teaching order
  // and are spread evenly through the session
  const rev = shuffle(due, rng);
  const out = [];
  const gap = fresh.length ? Math.max(1, Math.floor(rev.length / fresh.length)) : 0;
  let r = 0;
  for (const f of fresh) {
    for (let k = 0; k < gap && r < rev.length; k++) out.push(rev[r++]);
    out.push(f);
  }
  while (r < rev.length) out.push(rev[r++]);
  return out;
}

// Extra practice when nothing is due: weakest items first.
export function extraSession(course, state, n = 10, rng = Math.random) {
  return shuffle(
    Object.entries(state.items)
      .filter(([id]) => course.items.has(id))
      .sort((a, b) => a[1].b - b[1].b || b[1].bad - a[1].bad)
      .slice(0, n)
      .map(([id]) => id),
    rng,
  );
}

export function shuffle(a, rng = Math.random) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

// ---------- questions ----------

const HOMOPHONES = [['there', 'their', "they're"], ['here', 'hear'], ['see', 'sea'], ['one', 'won'], ['sun', 'son'], ['to', 'too', 'two'], ['be', 'bee'], ['blue', 'blew'], ['night', 'knight'], ['bare', 'bear'], ['no', 'know'], ['new', 'knew'], ['week', 'weak'], ['tail', 'tale'], ['pair', 'pear'], ['fair', 'fare'], ['tie', 'tye'], ['dear', 'deer'], ['knot', 'not'], ['flies', 'flys'], ['hour', 'our'], ['whole', 'hole'], ['which', 'witch'], ['wait', 'weight'], ['road', 'rode'], ['eight', 'ate']];
const homoOf = (w) => HOMOPHONES.find((h) => h.includes(w.toLowerCase())) || [w.toLowerCase()];

export function needsSentence(word) {
  return homoOf(word).length > 1;
}

export function makeQuestion(course, state, id, rng = Math.random) {
  const it = course.items.get(id);
  const unit = course.units[it.unit];
  const isNew = !state.items[id];
  const q = { id, type: it.type, isNew, unit };
  if (it.type === 'gpc') {
    const g = GPCS[it.key];
    const sameSound = new Set(Object.values(GPCS).filter((x) => x.ph === g.ph).map((x) => x.g));
    const pool = [...(unit.taught || [])].map((k) => GPCS[k]).filter((x) => !sameSound.has(x.g));
    const seenG = new Set([g.g]);
    const opts = [];
    for (const x of shuffle(pool, rng)) {
      if (seenG.has(x.g)) continue;
      seenG.add(x.g);
      opts.push(x.g);
      if (opts.length === 3) break;
    }
    Object.assign(q, { key: it.key, kw: g.kw, pos: g.pos, answer: g.g, options: shuffle([g.g, ...opts], rng) });
  } else if (it.type === 'read') {
    const w = it.word;
    const ban = new Set(homoOf(w));
    const cands = [];
    for (const [, x] of course.items) {
      if (x.type !== 'read' || x.unit > Math.max(it.unit, state.cur) || ban.has(x.word.toLowerCase())) continue;
      let score = Math.abs(x.word.length - w.length) * 2;
      if (x.word[0] === w[0]) score -= 2;
      if (x.word.at(-1) === w.at(-1)) score -= 1;
      cands.push([score + rng() * 2, x.word]);
    }
    cands.sort((a, b) => a[0] - b[0]);
    const opts = [...new Set(cands.map((c) => c[1]))].filter((x) => x !== w).slice(0, 2);
    Object.assign(q, { word: w, answer: w, options: shuffle([w, ...opts], rng) });
  } else if (it.type === 'spell') {
    Object.assign(q, { word: it.word, segs: it.segs, sentence: SENTENCES[it.word] || null, needsSentence: needsSentence(it.word) });
  } else if (it.type === 'cew') {
    Object.assign(q, { word: it.word, marked: it.marked, sentence: SENTENCES[it.word] || null });
  } else if (it.type === 'yn') {
    Object.assign(q, { text: it.text, answer: it.answer });
  } else if (it.type === 'dict') {
    Object.assign(q, { text: it.text });
  } else if (it.type === 'pair') {
    const say = it.words[Math.floor(rng() * 2)];
    Object.assign(q, { say, answer: say, options: shuffle(it.words, rng) });
  } else if (it.type === 'trap') {
    Object.assign(q, { word: it.word, say: it.word, answer: it.word, wrong: it.wrong, lang: it.lang, options: shuffle([it.word, it.wrong], rng), sentence: SENTENCES[it.word] || null });
  }
  return q;
}

// ---------- answer checking ----------

export const norm = (s) => s.toLowerCase().replace(/[\u2018\u2019`]/g, "'").replace(/\s+/g, ' ').trim();

export function checkSpelling(target, typed) {
  return norm(target) === norm(typed);
}

// Word-by-word marking for dictation; punctuation and capitals are not marked.
export function checkDictation(target, typed) {
  const clean = (s) => norm(s).replace(/[^a-z' ]/g, '').split(' ').filter(Boolean);
  const t = clean(target), y = clean(typed);
  const words = t.map((w, i) => ({ w, ok: y[i] === w }));
  return { ok: words.every((x) => x.ok) && y.length === t.length, words };
}

export function stageList(course) {
  const seen = new Map();
  course.units.forEach((u, i) => {
    if (u.kind !== 'confusion' && !seen.has(u.stage)) seen.set(u.stage, i);
  });
  return [...seen].map(([stage, idx]) => ({ stage, idx }));
}
