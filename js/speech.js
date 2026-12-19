// Text to speech with the browser's built-in engine (Web Speech API).
// Prefers a British English voice that runs on the device (localService), so it
// keeps working offline. Android: install "English (United Kingdom)" in the
// phone's text-to-speech settings. iPhone/iPad: British voices are built in.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voices = [];
let chosen = null;
let rate = 0.85;
const listeners = new Set();

export const supported = () => !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

function score(v) {
  const lang = (v.lang || '').replace('_', '-').toLowerCase();
  let s = 0;
  if (lang === 'en-gb') s += 100;
  else if (lang.startsWith('en-gb')) s += 90;
  else if (lang === 'en-ie' || lang === 'en-au' || lang === 'en-nz') s += 40;
  else if (lang.startsWith('en')) s += 20;
  else return -1;
  if (v.localService) s += 30;
  if (/novelty|whisper|bad news|bells|bubbles|cellos|jester|organ|trinoids|zarvox|boing|albert|bahh|superstar|wobble|grandpa|grandma|rocko|shelley|flo|eddy|reed|sandy/i.test(v.name)) s -= 80;
  if (/enhanced|premium|natural|neural/i.test(v.name)) s += 10;
  return s;
}

function refresh() {
  if (!supported()) return;
  voices = synth.getVoices().filter((v) => score(v) >= 0).sort((a, b) => score(b) - score(a));
  listeners.forEach((f) => f(voices));
}

export function init(prefName, r) {
  if (r) rate = r;
  if (!supported()) return;
  refresh();
  if (prefName) chosen = voices.find((v) => v.name === prefName) || null;
  synth.addEventListener?.('voiceschanged', () => {
    refresh();
    if (prefName && !chosen) chosen = voices.find((v) => v.name === prefName) || null;
  });
}

export const onVoices = (f) => listeners.add(f);
export const list = () => voices;
export const current = () => chosen || voices[0] || null;
export function setVoice(name) { chosen = voices.find((v) => v.name === name) || null; }
export function setRate(r) { rate = r; }

// Status for the grown-up screen.
export function status() {
  if (!supported()) return { ok: false, msg: 'This browser has no speech engine.' };
  const v = current();
  if (!v) return { ok: false, msg: 'No English voice found yet.' };
  const lang = (v.lang || '').replace('_', '-').toLowerCase();
  if (!lang.startsWith('en-gb')) return { ok: true, warn: true, msg: `Using ${v.name} (${v.lang}). Install a British English voice for UK pronunciation.` };
  return { ok: true, msg: `Using ${v.name} (${v.lang})${v.localService ? ', works offline' : ', may need internet'}.` };
}

// Speak a list of chunks with short pauses between them. Must be first called
// from a tap on iOS. Resolves when done or cancelled.
export function say(parts, opts = {}) {
  if (!supported()) return Promise.resolve();
  const chunks = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
  synth.cancel();
  if (synth.paused) synth.resume();
  const v = current();
  return chunks.reduce((p, text) => p.then(() => new Promise((res) => {
    const u = new SpeechSynthesisUtterance(text);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = opts.rate || rate;
    u.pitch = 1;
    let done = false;
    const end = () => { if (!done) { done = true; res(); } };
    u.onend = end;
    u.onerror = end;
    // safety net: some engines never fire onend
    setTimeout(end, 1500 + text.length * 120);
    synth.speak(u);
  })), Promise.resolve());
}

export function stop() { if (supported()) synth.cancel(); }
