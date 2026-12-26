// Drives a page in headless Chrome with a clock that can be stepped, one frame at a time.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CLOCK = `(() => {
  const realNow = performance.now.bind(performance), realRaf = window.requestAnimationFrame.bind(window);
  const realSet = window.setTimeout.bind(window), realClear = window.clearTimeout.bind(window);
  const day0 = Date.now() - realNow();
  let held = false, offset = 0, at = 0;
  const now = () => held ? at : realNow() - offset;
  performance.now = now; Date.now = () => Math.round(day0 + now());
  // The 3D reads the document's timeline. Held, that is the film's clock; before, no frame counts as slow, so the 3D keeps its full sharpness.
  let real = 0, even = 0, shift = null;
  Object.defineProperty(AnimationTimeline.prototype, 'currentTime', { configurable: true, get() {
    if (held) { shift ??= even - at; return at + shift; } const n = realNow(); even += Math.min(n - real, 20); real = n; return even; } });
  // frames
  const queue = new Map(); let id = 1;
  const pump = () => { if (!held && queue.size) run(now()); };
  const run = (t) => { for (const [n, f] of [...queue]) { if (!queue.has(n)) continue; queue.delete(n); try { f(t); } catch (e) { console.error(e); } } };
  window.requestAnimationFrame = (f) => { const n = id++; queue.set(n, f); if (!held) realRaf(pump); return n; };
  window.cancelAnimationFrame = (n) => { queue.delete(n); };
  // timers: on the same clock, so that what waits a second waits a second of the film
  const timers = new Map(); let tid = 1e6;
  const arm = (n, t) => { t.real = realSet(() => { if (timers.delete(n)) t.f(...t.a); }, Math.max(0, t.due - now())); };
  window.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function') return realSet(f, ms);
    const n = tid++, t = { f, a, due: now() + (+ms || 0) }; timers.set(n, t); if (!held || !(ms > 4)) arm(n, t); return n; };
  window.clearTimeout = (n) => { const t = timers.get(n); if (t) { realClear(t.real); timers.delete(n); } else realClear(n); };
  const fire = () => { for (const [n, t] of [...timers].sort((x, y) => x[1].due - y[1].due)) if (t.due <= at && timers.delete(n)) { realClear(t.real); try { t.f(...t.a); } catch (e) { console.error(e); } } };
  const settle = () => new Promise((r) => realRaf(() => realRaf(r)));
  window.__clock = {
    hold() { at = now(); held = true; for (const t of timers.values()) realClear(t.real); },
    async step(ms, parts = 1) { for (let i = 0; i < parts; i++) { at += ms / parts; fire(); run(at); await settle(); } return at; },
    free() { offset = realNow() - at; held = false; for (const [n, t] of timers) arm(n, t); if (queue.size) realRaf(pump); },
  };
})()`;

export async function open({ url, width, height, scale = 1, mobile = false, seed = '' }) {
  const profile = await mkdtemp(join(tmpdir(), 'rig-'));
  const browser = spawn(chrome, ['--headless', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let port;
  for (let i = 0; i < 100 && !port; i++) { try { port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; } catch { await sleep(100); } }
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(pages.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  const waiting = new Map(); let last = 0; const logs = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    const c = waiting.get(m.id); if (!c) return; waiting.delete(m.id); m.error ? c[1](new Error(m.error.message)) : c[0](m.result); };
  const send = (method, params = {}) => new Promise((a, b) => { const id = ++last; waiting.set(id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: seed + CLOCK });
  await send('Page.navigate', { url });
  const deadline = Date.now() + 90000;
  while (!(await js("document.readyState === 'complete' && !document.querySelector('#loader, #pl-loader')"))) { if (Date.now() > deadline) throw new Error('did not load'); await sleep(250); }
  const shot = async (clip) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { scale: 1, ...clip } } : {}) })).data, 'base64');
  const mouse = (type, x, y, more = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !more.buttons ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1, ...more });
  return { send, js, shot, mouse, logs,
    /** Where the page's own controls are, by their accessible names. */
    controls: () => js(`(() => { const r = document.querySelector('compose-component').shadowRoot ?? document; const root = r.querySelector('#cmp_a11y_root') ?? document.querySelector('compose-component > div').shadowRoot.querySelector('#cmp_a11y_root'); const out = []; for (const e of root.querySelectorAll('*')) { const b = e.getBoundingClientRect(); const name = e.getAttribute('aria-label') || (e.children.length ? '' : e.textContent); if (name && b.width && b.bottom > 0 && b.top < innerHeight) out.push([e.getAttribute('role') || e.tagName, name.slice(0, 60), Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)]); } return out; })()`),
    async press(name) { const c = (await this.controls()).find((q) => q[1] === name && /button|tab|radio/i.test(q[0])) ?? (await this.controls()).find((q) => q[1] === name); if (!c) throw new Error('no control ' + name); await this.click(c[2], c[3]); return c; },
    async click(x, y) { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); },
    async close() { const gone = new Promise((r) => browser.once('exit', r)); browser.kill(); await gone; await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } };
}
