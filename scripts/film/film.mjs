// Films one tile of the README on the live portfolio, frame by frame, into frames/<tile>/ (not in git). rig.mjs holds the page's clock and
// moves it on by one frame at a time, so the film is smooth however long a picture takes. tiles.mjs says what happens in each tile.
// Then encode.py makes the picture. shoot.sh does both for all of them. Needs Node 22+, Google Chrome, and Pillow 11.3+ for encode.py.
//
// usage: node film.mjs <tile> [fps] [seconds] [scale]
import { open, sleep } from './rig.mjs'; import { writeFile, mkdir, rm } from 'node:fs/promises';
import { tiles } from './tiles.mjs';
const [name, fpsArg, secArg, scaleArg] = process.argv.slice(2);
const t = tiles[name]; const began = Date.now(); const fps = +fpsArg || 20, secs = +secArg || t.seconds, scale = +scaleArg || 1;
const dir = new URL(`frames/${name}/`, import.meta.url); await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
const [W, H] = t.view ?? [1440, 900];
const p = await open({ url: 'https://sudo-apt-install-brain.dev/', width: W, height: H, scale, mobile: !!t.mobile });
await sleep(t.boot ?? 6500);
if (t.id && t.id !== 'top') { await p.js(`location.hash='#${t.id}'`); await sleep(t.arrive ?? 3500); }
if (t.before) await t.before(p, sleep);
const cues = [];
for (const [at, what] of t.cues ?? []) cues.push([at, typeof what === 'string' ? await (async () => { const c = ((all) => all.find((q) => q[1] === what && /button|tab|radio/i.test(q[0])) ?? all.find((q) => q[1].startsWith(what) && /button|tab|radio/i.test(q[0])))(await p.controls()); if (!c) throw new Error('no control ' + what); return () => p.click(c[2], c[3]); })() : what]);
await p.js(`document.getElementById('app').style.opacity=0; ${t.words ? '' : "document.querySelectorAll('.words').forEach(w=>w.style.opacity=0);"} ${t.css ? `{const s=document.createElement('style');s.textContent=${JSON.stringify(t.css)};document.head.append(s);}` : ''}`);
await p.mouse('mouseMoved', ...(t.rest ?? [5, 450]));
await sleep(300); await p.js('__clock.hold()');
const parts = Math.max(1, Math.round(60 / fps));
const [x, y, width, height] = t.clip;
for (let i = 0; i < fps * secs; i++) {
  const at = i / fps;
  while (cues.length && cues[0][0] <= at + 1e-6) await cues.shift()[1](p, at);
  // A finger needs the page's clock to move on with it, or it has no speed.
  if (t.fine) for (let k = 0; k < parts; k++) { await t.during(p, at + k / parts / fps, secs); await p.js(`__clock.step(${1000 / fps / parts})`); }
  else { if (t.during) await t.during(p, at, secs); await p.js(`__clock.step(${1000 / fps}, ${parts})`); }
  await writeFile(new URL(String(i).padStart(4, '0') + '.png', dir), await p.shot({ x, y, width, height }));
}
if (p.logs.length) console.log(name, p.logs.slice(0, 4)); await p.close(); console.log(name, 'done', Math.round((Date.now() - began) / 1000) + ' s');
