// Reels 9:16 (1080x1920, 30 fps): node render/video.mjs <spec.json>
// spec: { name, out, segments: [
//   { type: "card", template: "intro"|"outro"|"question"|"tip", dur: s, ...data },
//   { type: "clip", file: "path relative to the spec", start: s, dur: s, kicker, caption, fit: "auto"|"cover"|"contain", zoom: 1.3 (landscape), x: 0..1 (frame centre), keepAudio: false },
//   { type: "photo", file: "photo", dur: s, kicker, caption, y: 0..1 (vertical crop, 0.4), zoomTo: 1.12 (slow zoom) }
// ], music: "warm-note"|"lofi-library"|"light-pulse"|path to an audio file }
// Default rule: music only, the room's audio is removed (privacy, and most people watch muted). keepAudio: true only with consent.
// Needs ffmpeg and Google Chrome.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CHROME } from './render.mjs';
import { CLUB, L, logoImg, colorVars, NB } from './config.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TPL = path.join(HERE, 'templates');
const W = 1080, H = 1920, FPS = 30;
const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f]).toString());

const brandChip = `<div class="vchip">${logoImg()}<div>${CLUB.club}<small>${L.tagline}</small></div></div>`;
const LIGHTS = `<div class="lights big"><i class="g"></i><i class="y"></i><i class="r"></i></div>`;

const VCSS = `
.vchip{position:absolute;left:70px;top:150px;display:flex;align-items:center;gap:16px;padding:12px 26px 12px 12px;border-radius:999px;background:rgba(6,38,58,.86);color:#fff;font:800 27px M}
.vchip img{width:64px}.vchip small{display:block;font:600 17px S;opacity:.75;margin-top:2px}
.cap{position:absolute;left:70px;right:70px;bottom:400px;padding:34px 40px;border-radius:30px;background:rgba(6,38,58,.9);color:#fff}
.cap .kicker{color:var(--yellow);font-size:22px}.cap h3{font:800 50px/1.12 M;letter-spacing:-.02em;margin-top:12px}
.stage{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 90px}
.stage .brand{position:absolute;left:90px;top:170px}
.lights.big i{width:64px;height:64px;opacity:.18}
.a{opacity:0;animation:up .7s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes on{to{opacity:1;box-shadow:0 0 50px currentColor}}
@keyframes off{to{opacity:.18;box-shadow:none}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.prog{position:absolute;left:90px;right:90px;bottom:340px;height:12px;border-radius:12px;background:rgba(255,255,255,.12);overflow:hidden}
.prog i{display:block;height:100%;background:var(--yellow);transform-origin:left;transform:scaleX(0)}
.clock{font:800 150px M;letter-spacing:-.03em;color:#fff;margin-top:40px}
`;

const CARDS = {
  intro: (d) => `<div class="stage">${brandCss()}
    <div class="kicker a" style="animation-delay:.2s">${d.kicker || L.introKicker}</div>
    <h1 class="a" style="animation-delay:.45s;margin-top:30px;font-size:${d.size || 100}px">${d.title}</h1>
    ${d.sub ? `<p class="body a" style="animation-delay:.8s;margin-top:34px;font-size:40px">${d.sub}</p>` : ''}</div>`,
  outro: (d) => `<div class="stage">${brandCss()}
    <div class="kicker a" style="animation-delay:.1s">${d.kicker || L.outroKicker}</div>
    <h1 class="a" style="animation-delay:.3s;margin-top:30px;font-size:${d.size || 96}px">${d.title || L.outroTitle}</h1>
    <p class="body a" style="animation-delay:.7s;margin-top:36px;font-size:40px">${d.sub || CLUB.meetingShort || CLUB.meetingLine}</p>
    <div class="a" style="animation-delay:1.1s;margin-top:60px"><span class="chip chip-y" style="font-size:40px;padding:26px 44px">${d.url || CLUB.website || ''}</span></div></div>`,
  question: (d) => {
    const t = d.timer || [3, 5.5, 8]; // when green, yellow and red light up (seconds from the card start)
    return `<div class="stage" style="justify-content:flex-start;padding-top:440px">${brandCss()}
    <div class="a" style="animation-delay:.1s">${LIGHTS}</div>
    <div class="kicker a" style="animation-delay:.3s;margin-top:50px">${d.kicker || L.questionKicker}</div>
    <h1 class="a" style="animation-delay:.5s;margin-top:26px;font-size:${d.size || 84}px">${d.q}</h1>
    <p class="body a" style="animation-delay:1.2s;margin-top:40px;font-size:40px">${d.sub || L.questionSub}</p>
    <div class="clock a" id="clk" style="animation-delay:1.6s">0:00</div>
    <p class="body a" style="animation-delay:${t[2] + .6}s;margin-top:20px;font-size:40px;color:#fff"><b>${d.end || L.questionEnd}</b></p>
    <style>.lights.big .g{animation:on .3s ${t[0]}s forwards,off .3s ${t[1]}s forwards;color:#2fb36a}
    .lights.big .y{animation:on .3s ${t[1]}s forwards,off .3s ${t[2]}s forwards;color:#f2df74}
    .lights.big .r{animation:on .3s ${t[2]}s forwards;color:#d9473d}</style>
    <script>window.__tick=(s)=>{const c=document.getElementById('clk');const k=Math.max(0,s-1.6);const sim=Math.min(${d.simTo || 120},k/(${t[2]}-1.6)*${d.simTo || 120});c.textContent=Math.floor(sim/60)+':'+String(Math.floor(sim%60)).padStart(2,'0')}</script></div>`;
  },
  tip: (d) => `<div class="stage">${brandCss()}
    <div class="kicker a" style="animation-delay:.1s">${d.kicker}</div>
    <h1 class="a" style="animation-delay:.3s;margin-top:30px;font-size:${d.size || 92}px">${d.title}</h1>
    <p class="body a" style="animation-delay:.9s;margin-top:36px;font-size:42px">${d.body}</p></div>`,
};
function brandCss() { return `<div class="brand a">${logoImg()}<div>${CLUB.club}<small>${L.tagline}</small></div></div>`; }

const page = (body, theme, extra = '') => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="brand.css">
<style>:root{--w:${W}px;--h:${H}px;--u:24px;--pad:90px;${colorVars()}}${VCSS}${extra}</style></head><body class="${theme}">${body}</body></html>`;

async function renderCard(b, seg, dir, i) {
  const p = await b.newPage(); await p.setViewport({ width: W, height: H });
  const data = Object.fromEntries(Object.entries(seg).map(([k, v]) => [k, NB(v)]));
  const tmp = path.join(TPL, `_v${process.pid}.html`);
  fs.writeFileSync(tmp, page(CARDS[seg.template](data) + '<div class="bar"></div>', seg.theme || 'dark'));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  const fdir = path.join(dir, `f${i}`); fs.mkdirSync(fdir, { recursive: true });
  const n = Math.round(seg.dur * FPS);
  for (let f = 0; f < n; f++) {
    const t = f / FPS;
    await p.evaluate((ms) => { document.getAnimations().forEach(a => { a.pause(); a.currentTime = ms; }); window.__tick && window.__tick(ms / 1000); }, t * 1000);
    await p.screenshot({ path: path.join(fdir, `${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  await p.close(); fs.unlinkSync(tmp);
  const out = path.join(dir, `s${i}.mp4`);
  ff(['-framerate', String(FPS), '-i', path.join(fdir, '%04d.jpg'), '-f', 'lavfi', '-t', String(seg.dur), '-i', 'anullsrc=r=48000:cl=stereo',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20', '-r', String(FPS), '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', out]);
  fs.rmSync(fdir, { recursive: true });
  return out;
}

async function renderOverlay(b, seg, dir, i) {
  const p = await b.newPage(); await p.setViewport({ width: W, height: H });
  const body = `${brandChip}${seg.caption ? `<div class="cap">${seg.kicker ? `<div class="kicker">${NB(seg.kicker)}</div>` : ''}<h3>${NB(seg.caption)}</h3></div>` : ''}`;
  const tmp = path.join(TPL, `_o${process.pid}.html`);
  fs.writeFileSync(tmp, page(body, '', 'html,body{background:transparent!important}'));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  const out = path.join(dir, `o${i}.png`);
  await p.screenshot({ path: out, omitBackground: true });
  await p.close(); fs.unlinkSync(tmp);
  return out;
}

function renderClip(seg, base, overlay, dir, i) {
  const src = path.resolve(base, seg.file);
  const info = probe(src); let { width, height } = info.streams[0];
  // phones store portrait video as landscape + rotation (side data); ffmpeg rotates on decode, so use rotated dimensions
  const rot = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream_side_data=rotation', '-of', 'json', src]).toString()).streams?.[0]?.side_data_list?.find((d) => 'rotation' in d)?.rotation || 0;
  if (Math.abs(rot) % 180 === 90) [width, height] = [height, width];
  const dur = seg.dur ?? (parseFloat(info.format.duration) - (seg.start || 0));
  const fit = seg.fit && seg.fit !== 'auto' ? seg.fit : (width / height < 0.7 ? 'cover' : 'contain');
  const fade = `fade=t=in:st=0:d=0.25,fade=t=out:st=${(dur - 0.25).toFixed(2)}:d=0.25`;
  const v = fit === 'cover'
    ? `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1[v0]`
    : `[0:v]split[a][b];[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=40:2,eq=brightness=-0.18[bg];[b]scale=${Math.round(W * (seg.zoom || 1.3))}:-2,crop=${W}:ih:(iw-${W})*${seg.x ?? 0.5}:0,setsar=1[fg];[bg][fg]overlay=0:(H-h)/2-120[v0]`;
  const fc = `${v};[1:v]format=rgba,fade=t=in:st=0.3:d=0.4:alpha=1[ov];[v0][ov]overlay=0:0,fps=${FPS},format=yuv420p,${fade}[v];` +
    (!seg.keepAudio ? `anullsrc=r=48000:cl=stereo,atrim=0:${dur}[a]` : `[0:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.2,afade=t=out:st=${(dur - 0.3).toFixed(2)}:d=0.3[a]`);
  const out = path.join(dir, `s${i}.mp4`);
  ff(['-ss', String(seg.start || 0), '-t', String(dur), '-i', src, '-loop', '1', '-t', String(dur), '-i', overlay,
    '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-t', String(dur), out]);
  return out;
}

function renderPhoto(seg, base, overlay, dir, i) {
  const src = path.resolve(base, seg.file); const dur = seg.dur || 3.5; const n = Math.round(dur * FPS);
  const z1 = seg.zoomTo || 1.12;
  // background: blurred photo; foreground: photo fitted to width with a slow zoom
  const fc = `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=40:2,eq=brightness=-0.18,setsar=1[bg];` +
    `[0:v]scale=${W * 2}:${W * 1.5}:force_original_aspect_ratio=increase,crop=${W * 2}:${W * 1.5}:(iw-ow)/2:(ih-oh)*${seg.y ?? 0.4},setsar=1,zoompan=z='1+(${z1}-1)*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=${W}x${W * 0.75}:fps=${FPS}[fg];` +
    `[bg][fg]overlay=0:(H-h)/2-120:shortest=1[v0];[1:v]format=rgba,fade=t=in:st=0.3:d=0.4:alpha=1[ov];[v0][ov]overlay=0:0,format=yuv420p,fade=t=in:st=0:d=0.25,fade=t=out:st=${(dur - 0.25).toFixed(2)}:d=0.25[v];` +
    `anullsrc=r=48000:cl=stereo,atrim=0:${dur}[a]`;
  const out = path.join(dir, `s${i}.mp4`);
  ff(['-loop', '1', '-t', String(dur), '-i', src, '-loop', '1', '-t', String(dur), '-i', overlay, '-filter_complex', fc, '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-r', String(FPS), '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-t', String(dur), out]);
  return out;
}

export async function renderVideo(specPath) {
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const base = path.dirname(path.resolve(specPath));
  const out = path.resolve(base, spec.out || '.'); fs.mkdirSync(out, { recursive: true });
  const dir = fs.mkdtempSync(path.join(out, '.tmp-'));
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
  const parts = [];
  for (const [i, seg] of spec.segments.entries()) {
    if (seg.type === 'card') parts.push(await renderCard(b, seg, dir, i));
    else if (seg.type === 'photo') parts.push(renderPhoto(seg, base, await renderOverlay(b, seg, dir, i), dir, i));
    else parts.push(renderClip(seg, base, await renderOverlay(b, seg, dir, i), dir, i));
    console.log(`segment ${i + 1}/${spec.segments.length} ok`);
  }
  await b.close();
  const list = path.join(dir, 'list.txt');
  fs.writeFileSync(list, parts.map(p => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
  const joined = path.join(dir, 'joined.mp4');
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', joined]);
  const final = path.join(out, `${spec.name || 'reel'}.mp4`);
  const args = ['-i', joined];
  const total = parseFloat(JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', joined]).toString()).format.duration);
  const music = spec.music === undefined ? (CLUB.music || 'warm-note') : spec.music;
  let fc;
  if (music) {
    const mf = /[\/.]/.test(music) ? path.resolve(base, music) : path.join(HERE, 'music', `${music}.wav`);
    args.push('-stream_loop', '-1', '-i', mf);
    const mus = `[1:a]atrim=0:${total.toFixed(2)},afade=t=in:st=0:d=0.6,afade=t=out:st=${(total - 1.8).toFixed(2)}:d=1.8,loudnorm=I=-16:TP=-1.5:LRA=11`;
    fc = spec.segments.some(s => s.keepAudio) ? `[0:a]loudnorm=I=-16:TP=-1.5[s];${mus},volume=0.25[m];[s][m]amix=inputs=2:duration=first:normalize=0[a]` : `${mus}[a]`;
  } else fc = '[0:a]loudnorm=I=-16:TP=-1.5:LRA=11[a]';
  ff([...args, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', '-t', total.toFixed(2), final]);
  // cover frame (first frame after the intro) for previews
  ff(['-ss', String(Math.min(1.8, spec.segments[0].dur || 1)), '-i', final, '-frames:v', '1', '-q:v', '3', path.join(out, `${spec.name || 'reel'}-cover.jpg`)]);
  fs.rmSync(dir, { recursive: true });
  return final;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { console.error('usage: node render/video.mjs <spec.json>'); process.exit(1); }
  console.log(await renderVideo(process.argv[2]));
}
