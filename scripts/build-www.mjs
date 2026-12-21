// Copies the web app into www/ for the App Store and Google Play builds (Capacitor).
// The website itself (GitHub Pages) is served straight from the repository root.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'www');
const FILES = ['index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'privacy.html'];
const DIRS = ['js', 'fonts', 'icons'];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of FILES) fs.copyFileSync(path.join(root, f), path.join(out, f));
for (const d of DIRS) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
console.log(`www/ ready: ${FILES.length} files and ${DIRS.join(', ')}`);
