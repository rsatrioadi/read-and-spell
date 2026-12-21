// Checks store text against each store's character limits.
import fs from 'node:fs';
const md = fs.readFileSync(new URL('./listing.md', import.meta.url), 'utf8');
const row = (name) => md.match(new RegExp(`\\| ${name} \\| (.+?) \\| \\d+ \\|`))[1];
const section = (h) => md.split(`## ${h}`)[1].split('\n## ')[0].replace(/^[^\n]*\n/, '').trim();
const checks = [
  ['App Store name', row('App Store name'), 30],
  ['App Store subtitle', row('App Store subtitle'), 30],
  ['Google Play title', row('Google Play title'), 30],
  ['Google Play short description', row('Google Play short description'), 80],
  ['Keywords', section('App Store keywords (100 characters, comma-separated, no spaces needed)'), 100],
  ['Promotional text', section('App Store promotional text (170)'), 170],
  ['Description', section('Description (App Store and Google Play, 4000)'), 4000],
];
let bad = 0;
for (const [name, text, max] of checks) {
  const ok = [...text].length <= max;
  if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${[...text].length}/${max}`);
}
process.exit(bad ? 1 : 0);
