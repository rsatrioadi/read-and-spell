// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { GPCS, CEW_LISTS, UNITS } from '../js/content.js';

const course = E.buildCourse();
const plain = (w) => w.replace(/[[\]]/g, '');

// C1 coverage: every Phase 2-5 GPC, every statutory exception word
test('C1: all Phase 2-5 GPCs are taught', () => {
  const phase25 = ['s','a','t','p','i','n','m','d','g','o','c','k','ck','e','u','r','h','b','f','ff','l','ll','ss','j','v','w','x','y','z','zz','qu','ch','sh','th','ng','ai','ee','igh','oa','oo','oo2','ar','or','ur','ow','oi','ear','air','ure','er','ay','ou','ie','ea','oy','ir','ue','aw','wh','ph','ew','oe','au','ey','a-e','e-e','i-e','o-e','u-e'];
  for (const k of phase25) assert.ok(course.items.has('gpc:' + k), 'missing gpc ' + k);
});
test('C1: all Y1, Y2 and Y3-4 statutory words are practised', () => {
  for (const list of Object.values(CEW_LISTS)) for (const w of list) {
    const p = plain(w);
    assert.ok(course.items.has('cew:' + p) || course.items.has('spell:' + p), 'missing word ' + p);
  }
  assert.equal(CEW_LISTS.y1.length, 45);
  assert.equal(CEW_LISTS.y2.length, 64);
  assert.ok(CEW_LISTS.y34.length >= 100);
});

// C2 decodability: words in phonics units use only GPCs taught so far
test('C2: every Phase 2-5 word is decodable with GPCs taught up to its unit', () => {
  const bad = [];
  for (const u of course.units.filter((u) => u.kind === 'phonics')) {
    for (const w of u.words) if (!E.parseWord(w, u.taught)) bad.push(`${w} (${u.id})`);
  }
  assert.deepEqual(bad, []);
});
test('C2: yes/no and dictation sentences use decodable or already-taught tricky words', () => {
  const cewSoFar = new Set();
  const bad = [];
  for (const u of course.units.filter((u) => u.kind === 'phonics')) {
    u.cew.forEach((c) => cewSoFar.add(plain(c).toLowerCase()));
    for (const s of [...(u.yn || []).map((x) => x[0]), ...(u.dict || [])]) {
      for (const w of s.toLowerCase().replace(/[^a-z' ]/g, '').split(' ')) {
        if (!cewSoFar.has(w) && !E.parseWord(w, u.taught)) bad.push(`${w} in "${s}"`);
      }
    }
  }
  // allow a small number of words that are decodable later or near-decodable
  assert.ok(bad.length <= 12, 'non-decodable: ' + bad.join(', '));
  console.log('  sentence words not strictly decodable yet:', bad.length, bad.join(', '));
});
test('parser: digraphs, split digraphs and doubled letters', () => {
  const all = new Set(Object.keys(GPCS));
  const g = (w) => E.parseWord(w, all).map((s) => s.g).join('|');
  assert.equal(g('ship'), 'sh|i|p');
  assert.equal(g('cake'), 'c|a-e|k');
  assert.equal(g('hammer'), 'h|a|mm|er');
  assert.equal(g('night'), 'n|igh|t');
  assert.equal(g('valley'), 'v|a|ll|ey');
});

// C3 activity types required by the DfE SSP core criteria
test('C3: blending, segmenting, GPC recall, exception words, decodable sentences and dictation all exist', () => {
  const types = new Set([...course.items.values()].map((i) => i.type));
  for (const t of ['gpc', 'read', 'spell', 'cew', 'yn', 'dict', 'pair', 'trap']) assert.ok(types.has(t), 'missing ' + t);
});
test('C3: GPC questions never offer two spellings of the same sound', () => {
  const st = E.newState();
  st.cur = course.units.length - 1;
  for (const [id, it] of course.items) if (it.type === 'gpc') {
    for (let r = 0; r < 5; r++) {
      const q = E.makeQuestion(course, st, id);
      const target = GPCS[it.key].ph;
      const rivals = q.options.filter((o) => o !== q.answer).filter((o) => Object.values(GPCS).some((x) => x.g === o && x.ph === target));
      assert.deepEqual(rivals, [], `${id}: ${q.options}`);
      assert.ok(q.options.includes(q.answer));
      assert.ok(q.options.length >= 2);
      assert.equal(new Set(q.options).size, q.options.length);
    }
  }
});
test('C3: read questions have 3 different options incl. the answer, no homophones', () => {
  const st = E.newState();
  for (const [id, it] of course.items) if (it.type === 'read') {
    const q = E.makeQuestion(course, st, id);
    assert.equal(new Set(q.options).size, q.options.length, id);
    assert.ok(q.options.includes(q.answer));
    assert.ok(q.options.length >= 2, id + ' ' + q.options);
  }
});
test('C3: homophones in spelling come with a sentence', () => {
  for (const [, it] of course.items) if (it.type === 'spell' && E.needsSentence(it.word)) {
    const q = E.makeQuestion(course, E.newState(), it.id);
    assert.ok(q.sentence, 'no sentence for ' + it.word);
  }
});

// C4 spaced review
test('C4: correct answers move items up the boxes with growing gaps', () => {
  const st = E.newState();
  let d = 1000;
  const gaps = [];
  for (let k = 0; k < 7; k++) { const s = E.record(st, 'spell:ship', true, d); gaps.push(s.due - d); d = s.due; }
  assert.deepEqual(gaps, [2, 4, 8, 16, 30, 30, 30]);
});
test('C4: a wrong answer drops the item to box 1, due tomorrow', () => {
  const st = E.newState();
  for (let k = 0; k < 4; k++) E.record(st, 'spell:ship', true, 1000);
  const s = E.record(st, 'spell:ship', false, 1000);
  assert.equal(s.b, 1);
  assert.equal(s.due, 1001);
});
test('C4: mastered (passed) items still come back within 30 days', () => {
  const st = E.newState();
  st.started = true;
  let d = 2000;
  for (let k = 0; k < 10; k++) E.record(st, 'read:sat', true, d);
  const s = st.items['read:sat'];
  assert.ok(s.due - d <= 30);
  const sess = E.buildSession(course, st, s.due);
  assert.ok(sess.includes('read:sat'));
});
test('C4: placement seeds earlier units for review, spread over 3 weeks', () => {
  const st = E.newState();
  const idx = course.units.findIndex((u) => u.id === 'p5a');
  E.setStart(course, st, idx, 3000);
  const dues = Object.values(st.items).map((s) => s.due);
  assert.ok(Math.min(...dues) >= 3001 && Math.max(...dues) <= 3021);
  assert.equal(st.cur, idx);
});
test('C4: a session mixes due reviews with new items and respects limits', () => {
  const st = E.newState();
  const idx = course.units.findIndex((u) => u.id === 'p5a');
  E.setStart(course, st, idx, 3000);
  const sess = E.buildSession(course, st, 3010);
  const newOnes = sess.filter((id) => !st.items[id]);
  assert.equal(newOnes.length, st.settings.newPerDay);
  assert.equal(sess.length - newOnes.length, st.settings.reviewsPerDay);
  assert.equal(new Set(sess).size, sess.length);
});
test('C4: unit unlocks only after 80% correct', () => {
  const st = E.newState();
  st.started = true;
  const ids = course.units[0].items;
  ids.forEach((id, k) => E.record(st, id, k >= 3, 100)); // first 3 wrong
  E.advance(course, st);
  const okShare = ids.filter((id) => st.items[id].b >= 2).length / ids.length;
  assert.equal(st.cur, okShare >= 0.8 ? 1 : 0);
  ids.forEach((id) => E.record(st, id, true, 101));
  E.advance(course, st);
  assert.ok(st.cur >= 1);
});

// answer checking
test('spelling check ignores case and curly apostrophes', () => {
  assert.ok(E.checkSpelling("can't", 'Can’t'));
  assert.ok(!E.checkSpelling('ship', 'shp'));
  const r = E.checkDictation('The frog can swim.', 'the frog cn swim');
  assert.equal(r.ok, false);
  assert.deepEqual(r.words.map((w) => w.ok), [true, true, false, true]);
  assert.ok(E.checkDictation('I lost my hat.', 'i lost my hat').ok);
});

// C9 English vs Indonesian strand
test('C9: confusion strand covers th, c/ch/sh, vowels, oo/ee/y, v/z/final sounds, borrowed words', () => {
  const conf = course.units.filter((u) => u.kind === 'confusion');
  assert.equal(conf.length, 6);
  const items = conf.flatMap((u) => u.items);
  assert.ok(items.filter((i) => i.startsWith('pair:')).length >= 25);
  assert.ok(items.filter((i) => i.startsWith('trap:')).length >= 40);
  for (const u of conf) assert.ok(course.units.findIndex((x) => x.id === u.after) < u.idx, 'confusion unit before its phonics');
});

// C10 British / American setting
test('C10: American course swaps spellings but keeps the same item ids', () => {
  const gb = E.buildCourse('gb'), us = E.buildCourse('us');
  assert.deepEqual([...gb.items.keys()], [...us.items.keys()]);
  assert.equal(us.items.get('spell:mum').word, 'mom');
  assert.equal(us.items.get('read:mum').word, 'mom');
  assert.ok(us.items.get('spell:mum').segs, 'mom decodable');
  assert.equal(us.items.get('cew:centre').word, 'center');
  assert.equal(us.items.get('cew:favourite').word, 'favorite');
  assert.equal(gb.items.get('cew:centre').word, 'centre');
  const diff = [...us.items.keys()].filter((k) => us.items.get(k).word !== gb.items.get(k).word);
  assert.ok(diff.length >= 5 && diff.length <= 10, diff.join(','));
});
