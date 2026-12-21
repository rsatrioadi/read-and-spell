// Text to speech with the browser's built-in engine (Web Speech API).
// Prefers a British (or, if chosen, American) English voice that runs on the device (localService), so it
// keeps working offline. Android: install "English (United Kingdom)" in the
// phone's text-to-speech settings. iPhone/iPad: British voices are built in.

// In the App Store / Google Play build (Capacitor), speak with the phone's own
// text-to-speech engine through @capacitor-community/text-to-speech, because
// Android's WebView has no Web Speech API. The shim below looks like
// window.speechSynthesis so the rest of this file stays the same.
const cap = typeof window !== 'undefined' ? window.Capacitor : null;
const nativeTTS = cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.TextToSpeech;

function nativeSynth(T) {
  let all = [];
  const changed = [];
  let stopping = Promise.resolve();
  T.getSupportedVoices().then(({ voices }) => {
    all = (voices || []).map((v, i) => ({ name: v.name, lang: v.lang, localService: v.localService !== false, default: !!v.default, voiceURI: v.voiceURI, index: i }));
    changed.forEach((f) => f());
  }).catch(() => {});
  return {
    paused: false,
    getVoices: () => all,
    addEventListener: (name, f) => { if (name === 'voiceschanged') changed.push(f); },
    resume() {},
    cancel() { stopping = T.stop().catch(() => {}); },
    speak(u) {
      const o = { text: u.text, lang: u.lang || 'en-GB', rate: u.rate || 1, pitch: u.pitch || 1, volume: 1, category: 'ambient' };
      if (u.voice && Number.isInteger(u.voice.index)) o.voice = u.voice.index;
      stopping.then(() => T.speak(o)).then(() => u.onend && u.onend(), () => u.onerror && u.onerror());
    },
  };
}

const synth = nativeTTS ? nativeSynth(nativeTTS) : (typeof window !== 'undefined' ? window.speechSynthesis : null);
const Utterance = nativeTTS ? function (text) { this.text = text; } : (typeof SpeechSynthesisUtterance !== 'undefined' ? SpeechSynthesisUtterance : null);
let voices = [];
let chosen = null;
let rate = 0.85;
let dialect = 'gb'; // 'gb' or 'us'
const NAME = { gb: 'British', us: 'American' };
const REGION = { gb: 'United Kingdom', us: 'United States' };
const listeners = new Set();

export const supported = () => !!synth && !!Utterance;

function score(v) {
  const lang = (v.lang || '').replace('_', '-').toLowerCase();
  let s = 0;
  const want = 'en-' + dialect;
  const near = dialect === 'gb' ? ['en-ie', 'en-au', 'en-nz'] : ['en-ca'];
  if (lang === want) s += 100;
  else if (lang.startsWith(want)) s += 90;
  else if (near.includes(lang)) s += 40;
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

export function init(prefName, r, d) {
  if (r) rate = r;
  if (d) dialect = d;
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
// Switching accent re-ranks voices and drops a hand-picked voice.
export function setDialect(d) { dialect = d; chosen = null; refresh(); }
export const dialectName = () => NAME[dialect];
export const regionName = () => REGION[dialect];

// Status for the grown-up screen.
export function status() {
  if (!supported()) return { ok: false, msg: 'This browser has no speech engine.' };
  const v = current();
  if (!v) return { ok: false, msg: 'No English voice found yet.' };
  const lang = (v.lang || '').replace('_', '-').toLowerCase();
  if (!lang.startsWith('en-' + dialect)) return { ok: true, warn: true, msg: `Using ${v.name} (${v.lang}). Install an ${NAME[dialect]} English voice, English (${REGION[dialect]}), for the right accent.` };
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
    const u = new Utterance(text);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = dialect === 'us' ? 'en-US' : 'en-GB';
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
