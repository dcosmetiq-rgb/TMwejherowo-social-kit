// Graphics and carousels: node render/render.mjs <spec.json>
// spec: { out: "output folder (relative to the spec)", format: "4:5"|"1:1"|"9:16", pdf: true|false, name: "prefix", slides: [ {type, ...} ] }
// Slide types: cover, point, list, photo, quote, question, stat, cta. See docs/RENDERING.md.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CLUB, L, logoImg, CHROME, colorVars, NB } from './config.mjs';
export { CHROME };

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TPL = path.join(HERE, 'templates');
export const SIZES = { '4:5': [1080, 1350], '1:1': [1080, 1080], '9:16': [1080, 1920], '16:9': [1920, 1080] };

const BUBBLE = `<svg class="bubble" viewBox="0 0 120 100" fill="none" stroke="#f2df74" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10h100v58H45L22 90V68H10z"/><circle cx="40" cy="39" r="2" fill="#f2df74"/><circle cx="60" cy="39" r="2" fill="#f2df74"/><circle cx="80" cy="39" r="2" fill="#f2df74"/></svg>`;
const ARROW = `<svg width="34" height="20" viewBox="0 0 34 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10h28M22 2l8 8-8 8"/></svg>`;
const brand = (sub = L.tagline) => `<div class="brand">${logoImg()}<div>${CLUB.club}<small>${sub}</small></div></div>`;
const pager = (s) => s.n ? `<span class="pager">${String(s.n).padStart(2, '0')} / ${String(s.total).padStart(2, '0')}</span>` : '<span></span>';
const foot = (s, right) => `<div class="foot">${pager(s)}${right ?? `<span class="url">${CLUB.website || ''}</span>`}</div>`;
const img = (p, base) => /^(https?|file):/.test(p) ? p : pathToFileURL(path.resolve(base, p)).href;

const T = {
  cover: (s) => `<div class="pad">${brand()}<div class="grow"></div>
    ${s.kicker ? `<div class="kicker">${s.kicker}</div>` : ''}
    <h1 style="margin-top:28px">${s.title}</h1>
    ${s.sub ? `<p class="body" style="margin-top:30px;max-width:900px">${s.sub}</p>` : ''}
    <div class="grow"></div>${foot(s, s.swipe === false ? undefined : `<span class="swipe">${L.swipe} ${ARROW}</span>`)}</div>`,
  point: (s) => `<div class="pad">${s.kicker ? `<div class="kicker">${s.kicker}</div>` : brand()}<div class="grow"></div>
    ${s.big ? `<div class="num">${s.big}</div>` : ''}
    <h2 style="margin-top:34px">${s.title}</h2>
    <p class="body" style="margin-top:30px">${s.body}</p>
    ${s.tip ? `<div class="card" style="margin-top:40px"><div class="kicker" style="margin-bottom:12px">${s.tipLabel || L.tryIt}</div><p class="body" style="color:inherit"><b>${s.tip}</b></p></div>` : ''}
    <div class="grow"></div>${foot(s)}</div>`,
  list: (s) => `<div class="pad">${brand()}<div class="grow"></div>
    ${s.kicker ? `<div class="kicker">${s.kicker}</div>` : ''}
    <h2 style="margin:26px 0 44px">${s.title}</h2>
    <ul class="ticks">${s.items.map(i => `<li>${i}</li>`).join('')}</ul>
    <div class="grow"></div>${foot(s)}</div>`,
  // photo on top (no logo or text over faces, TI logo contrast rule), text on a dark panel
  photo: (s, base) => `<div class="photo" style="bottom:auto;height:${s.photoH || 60}%;background-image:url('${img(s.img, base)}');background-position:${s.pos || 'center'}"></div>
    <div class="pad" style="top:calc(${s.photoH || 60}% + 52px);color:#fff">
    ${s.kicker ? `<div class="kicker" style="color:var(--yellow)">${s.kicker}</div>` : ''}
    <h2 style="margin-top:18px;color:#fff;font-size:calc(var(--u)*${s.size || 3.3})">${s.title}</h2>
    ${s.sub ? `<p class="body" style="margin-top:18px;color:#d6e2ea">${s.sub}</p>` : ''}
    <div class="grow"></div><div class="foot photo-foot">${brand(s.brandSub)}<span class="url" style="color:#fff">${s.url || CLUB.website || ''}</span></div></div>`,
  quote: (s) => `<div class="pad">${brand()}<div class="grow"></div>${BUBBLE}
    <h2 style="margin-top:40px;font-size:calc(var(--u)*${s.size || 3.4})">${s.quote}</h2>
    ${s.who ? `<p class="body" style="margin-top:36px"><b>${s.who}</b>${s.role ? `<br>${s.role}` : ''}</p>` : ''}
    <div class="grow"></div>${foot(s)}</div>`,
  question: (s) => `<div class="pad">${brand()}<div class="grow"></div>
    <div class="lights"><i class="g on" style="color:#2fb36a"></i><i class="y"></i><i class="r"></i></div>
    <div class="kicker" style="margin-top:44px">${s.kicker || L.weeklyQuestion}</div>
    <h2 style="margin-top:24px">${s.q}</h2>
    <p class="body" style="margin-top:30px">${s.sub || L.weeklyQuestionSub}</p>
    <div class="grow"></div>${foot(s)}</div>`,
  stat: (s) => `<div class="pad">${brand()}<div class="grow"></div>
    <div class="num" style="font-size:calc(var(--u)*${s.size || 12})">${s.num}</div>
    <h2 style="margin-top:30px">${s.title}</h2>
    ${s.body ? `<p class="body" style="margin-top:26px">${s.body}</p>` : ''}
    <div class="grow"></div>${foot(s, s.source ? `<span class="legal">${s.source}</span>` : undefined)}</div>`,
  cta: (s) => `<div class="pad">${brand()}<div class="grow"></div>
    ${s.kicker ? `<div class="kicker">${s.kicker}</div>` : ''}
    <h1 style="margin-top:26px">${s.title}</h1>
    <p class="body" style="margin-top:30px">${s.sub || CLUB.meetingLine}</p>
    <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:44px"><span class="chip chip-y">${s.button || L.ctaButton}</span></div>
    <div class="grow"></div>${foot(s, `<span class="url">${s.url || CLUB.website || ''}</span>`)}</div>`,
};

export function slideHtml(s0, fmt, base) {
  const s = Object.fromEntries(Object.entries(s0).map(([k, v]) => [k, ['img', 'css', 'type', 'theme', 'pos'].includes(k) ? v : NB(v)]));
  const [w, h] = SIZES[fmt];
  const theme = s.theme || ({ cover: 'dark', cta: 'dark', photo: 'dark', quote: 'maroon' }[s.type] || 'light');
  const pad = fmt === '9:16' ? 90 : 80;
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="brand.css">
<style>:root{--w:${w}px;--h:${h}px;--u:20px;--pad:${pad}px;${colorVars()}}${fmt === '9:16' ? '.pad{inset:220px var(--pad) 300px var(--pad)}' : ''}${s.css || ''}</style></head>
<body class="${theme}">${T[s.type](s, base)}<div class="bar"></div></body></html>`;
}

export async function renderSpec(specPath) {
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const base = path.dirname(path.resolve(specPath));
  const out = path.resolve(base, spec.out || '.');
  fs.mkdirSync(out, { recursive: true });
  const fmt = spec.format || '4:5';
  const [w, h] = SIZES[fmt];
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  const total = spec.slides.length, files = [];
  for (const [i, s0] of spec.slides.entries()) {
    const s = { ...s0 };
    if (spec.number !== false && total > 1 && s.n === undefined) { s.n = i + 1; s.total = total; }
    const tmp = path.join(TPL, `_tmp_${process.pid}.html`);
    fs.writeFileSync(tmp, slideHtml(s, fmt, base));
    await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.fonts.ready);
    const overflow = await p.evaluate(() => { const pad = document.querySelector('.pad'); return pad ? pad.scrollHeight > pad.clientHeight + 2 : false; });
    if (overflow) console.warn(L.overflowWarning.replace('{n}', i + 1).replace('{type}', s.type));
    const f = path.join(out, `${spec.name || 'slide'}-${String(i + 1).padStart(2, '0')}.png`);
    await p.screenshot({ path: f });
    files.push(f); fs.unlinkSync(tmp);
  }
  if (spec.pdf && files.length > 1) {
    const html = `<!doctype html><html><head><style>@page{size:${w}px ${h}px;margin:0}body{margin:0}img{display:block;width:${w}px;height:${h}px;page-break-after:always}</style></head><body>${files.map(f => `<img src="${pathToFileURL(f).href}">`).join('')}</body></html>`;
    const tmp = path.join(out, '_pdf.html'); fs.writeFileSync(tmp, html);
    await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
    const pdf = path.join(out, `${spec.name || 'carousel'}-linkedin.pdf`);
    await p.pdf({ path: pdf, width: `${w}px`, height: `${h}px`, printBackground: true });
    fs.unlinkSync(tmp); files.push(pdf);
  }
  await b.close();
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { console.error('usage: node render/render.mjs <spec.json>'); process.exit(1); }
  const files = await renderSpec(process.argv[2]);
  console.log(files.map(f => path.relative(process.cwd(), f)).join('\n'));
}
