// What each tile shows: the chapter (id), the part of the window (clip), and which of the page's own buttons are pressed when (cues).
const S = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
/** Follows a path of [second, place] points, easing between them. */
const path = (points) => (t) => { let i = 0; while (i < points.length - 2 && t > points[i + 1][0]) i++; const [a, x] = points[i], [b, y] = points[i + 1]; return x + (y - x) * S((t - a) / (b - a)); };
/** Scrolls the page along a path, with the wheel. */
const scroll = (points, x, y) => { const at = path(points); let was = 0; return (p, t) => { const to = at(t), by = to - was; was = to; return Math.abs(by) < 0.01 ? null : p.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: by }); }; };
/**
 * One finger, up the window by so many [px] in [secs], beginning at each of the [starts]. Its events carry the film's time and come as close
 * together as a real finger's, or the page would take it for one that stopped before it let go.
 */
const swipes = (starts, x, from, px, secs) => { let began, was = 0; const parts = Math.round(secs * 60); return async (p, t) => {
  began ??= Date.now() / 1000 - t;
  const touch = (type, i, s) => p.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: from - px * i / parts }], timestamp: began + s + i / 60 });
  for (const s of starts) for (let i = 0; i <= parts; i++) { const at = s + i / 60; if (at > t + 1e-6 || at <= was + 1e-6) continue;
    await touch(i ? 'touchMove' : 'touchStart', i, s); if (i === parts) await touch('touchEnd', i, s); }
  was = t; }; };
/** Lets the page's own words in once the first screen has gone by. Over that the headline alone is enough. */
const words = (from, to) => (p) => p.js(`(() => { const y = -(document.querySelector('#stage .ground').style.transform.match(/, (-?[\\d.]+)px/)?.[1] ?? 0); document.getElementById('app').style.opacity = Math.min(1, Math.max(0, (y - ${from}) / ${to - from})); return y; })()`);
const all = (...steps) => async (p, t) => { for (const step of steps) await step(p, t); };
const TAGS = '.tag{font-size:23px!important;padding:9px 15px!important;border-radius:12px!important}';
const LIFT = 118;
/** Keeps the headline where it is while the page scrolls. */
const pin = (p) => p.js(`(() => { const w = [...document.querySelectorAll('.words')].find((e) => /I build/.test(e.textContent)); const r = w.getBoundingClientRect(); const c = w.cloneNode(true); w.style.visibility = 'hidden'; c.style.transform = 'none'; c.style.left = r.x + 'px'; c.style.top = r.y + 'px'; c.style.zIndex = 0; const g = document.querySelector('.grounds'); g.after(c); const q = c.getBoundingClientRect(); c.style.left = 2 * r.x - q.x + 'px'; c.style.top = 2 * r.y - q.y + 'px'; c.style.transformOrigin = '0 0'; c.style.transform = 'translate(-14px, ${LIFT}px) scale(0.8)'; })()`);
const turn = [[0, 0], [0.7, 0], [2.3, 880], [3.1, 1000], [3.7, 1500], [4.3, 1560], [4.8, 2050], [5.4, 2110], [5.9, 2600], [6.5, 2660], [8.1, -40], [9, -40]];
export const tiles = {
  hero: { id: 'top', words: true, clip: [30, 40, 1410, 830], seconds: 8.6, rest: [700, 450], before: pin, css: TAGS, during: scroll(turn, 700, 450) },
  small: { id: 'top', view: [390, 664], mobile: true, words: true, fine: true, clip: [0, 60, 390, 604], seconds: 10.6, rest: [200, 400],
    during: all(swipes([0.8, 2.2, 3.4, 4.6, 5.8, 7], 236, 480, 200, 0.25), scroll([[0, 0], [8.2, 0], [10.1, -3900], [10.7, -3900]], 200, 400), words(480, 610)) },
  pair: { id: 'pair', clip: [530, 60, 910, 835], seconds: 9, cues: [[0.4, 'Pair']] },
  apps: { id: 'apps', clip: [540, 70, 895, 821], seconds: 7.6, cues: [[0.4, 'Honk'], [1.8, 'Operations'], [3.6, 'Z1'], [5.4, 'EV Charging']] },
  beacon: { id: 'beacon', clip: [360, 65, 1080, 830], seconds: 6, cues: [[0.5, 'Send']] },
  modules: { id: 'modules', clip: [645, 60, 705, 830], seconds: 7, cues: [[0.4, 'Add the dependency'], [2.4, 'Pull out L0']] },
  frames: { id: 'frames', clip: [370, 70, 1066, 820], seconds: 8, cues: [[2.8, 'Poke the snail'], [4.8, 'After · drawn in Compose']] },
  climb: { id: 'story', clip: [645, 0, 765, 900], seconds: 9, rest: [700, 450], during: scroll([[0, 0], [0.5, 0], [8.2, 3520], [9, 3520]], 700, 450) },
  shelf: { id: 'shelf', clip: [0, 150, 1440, 450], seconds: 6.4, cues: [[0.3, 'Next project'], [1.9, 'Next project'], [3.5, 'Previous project'], [5, 'Previous project']] },
  notes: { id: 'notes', clip: [680, 40, 760, 850], seconds: 5, cues: [[0.6, 'Print another']] },
  layers: { id: 'top', clip: [560, 0, 780, 900], seconds: 9, rest: [700, 450], css: TAGS, during: (p) => p.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 450, deltaX: 0, deltaY: 2 * 3580 / 27 }) },
  contact: { id: 'contact', arrive: 11000, clip: [0, 440, 1440, 400], seconds: 5.4, cues: [[0.5, 'Shake the box']] },
};
