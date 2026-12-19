export const MOCK = () => {
  window.__spoken = [];
  const voices = [{ name: 'Google UK English Female', lang: 'en-GB', localService: true, default: false, voiceURI: 'g' }, { name: 'Samantha', lang: 'en-US', localService: true, default: true, voiceURI: 's' }];
  const synth = { speaking: false, paused: false, getVoices: () => voices, cancel() {}, resume() {}, addEventListener() {},
    speak(u) { window.__spoken.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.name }); setTimeout(() => u.onend && u.onend(), 5); } };
  Object.defineProperty(window, 'speechSynthesis', { value: synth });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
};

export async function answer(page, correct, onWrong) {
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
    if (!correct && onWrong) await onWrong();
    if (!correct && t !== 'dict') {
      await page.click('#next'); // Fix it -> copy
      for (const ch of target) await page.click(`.kb button[data-k="${ch}"]`);
      await page.click('.kb button[data-k="enter"]');
      return t;
    }
  }
  if (!correct && onWrong && t !== 'dict') await onWrong();
  await page.click('#next');
  return t;
}

