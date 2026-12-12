// Club settings shared by render.mjs and video.mjs.
// Reads club.config.json from the repo root (or the file in the CLUB_CONFIG environment variable).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..');
const file = process.env.CLUB_CONFIG ? path.resolve(process.env.CLUB_CONFIG) : path.join(ROOT, 'club.config.json');
if (!fs.existsSync(file)) {
  console.error(`Missing ${file}.\nCopy club.config.example.json (or club.config.example.pl.json) to club.config.json and fill it in.`);
  process.exit(1);
}
export const CLUB = JSON.parse(fs.readFileSync(file, 'utf8'));

// Text shown on graphics and video cards. Defaults are English; override them in "labels".
const DEFAULT_LABELS = {
  tagline: 'Public speaking club · Toastmasters International',
  swipe: 'Swipe',
  tryIt: 'Try it',
  weeklyQuestion: 'Table Topics of the week',
  weeklyQuestionSub: 'You have 1 to 2 minutes. No preparation. Answer in the comments or come to our meeting and try it live.',
  ctaButton: 'Add the meeting to your calendar',
  introKicker: 'Our meeting',
  outroKicker: 'Join us as a guest',
  outroTitle: 'Come to our next meeting.<br><em>You can just watch.</em>',
  questionKicker: 'Table Topics',
  questionSub: 'You have 2 minutes. No preparation.',
  questionEnd: 'Your answer? Write it in the comments.',
  overflowWarning: 'WARNING: slide {n} ({type}) has too much text',
};
export const L = { ...DEFAULT_LABELS, ...(CLUB.labels || {}) };

const logoPath = CLUB.logo ? path.resolve(ROOT, CLUB.logo) : null;
export const LOGO = logoPath && fs.existsSync(logoPath) ? pathToFileURL(logoPath).href : null;
if (!LOGO) console.warn('No logo found (club.config.json "logo"). Graphics will show the club name only. See brand/README.md.');
export const logoImg = () => (LOGO ? `<img src="${LOGO}" alt="">` : '');

export const CHROME = process.env.CHROME || CLUB.chrome || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find((p) => fs.existsSync(p));
if (!CHROME) { console.error('Google Chrome or Chromium not found. Set the CHROME environment variable to its path.'); process.exit(1); }

// Optional colour overrides, e.g. { "blue": "#004165" } becomes --blue in brand.css.
export const colorVars = () => Object.entries(CLUB.colors || {}).map(([k, v]) => `--${k}:${v}`).join(';');

// Non-breaking space after one-letter words (Polish and Czech typography). Off unless "typography": "pl".
export const NB = (v) => {
  if (CLUB.typography !== 'pl') return v;
  if (typeof v === 'string') return v.replace(/(^|[\s>(])([aiouwzAIOUWZ])\s+/g, '$1$2&nbsp;');
  return Array.isArray(v) ? v.map(NB) : v;
};
