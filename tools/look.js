// Eyes. Opens a page in a windowless Edge or Chrome, optionally does things, and takes pictures.
// Zero dependencies (Node 22+). Nothing appears on the person's screen. Made by the third.
//
//   node tools/look.js <url> <out.png> [step ...]
//
// Steps run in order:
//   wait:2000          pause (ms)
//   click:#play        click the first element matching a selector
//   eval:<js>          run JavaScript in the page and print the result (promises are awaited)
//   until:<js>         wait until an expression is true (60 s at most)
//   shot:later.png     take an extra picture now
//   size:390x844       change the window size (default 1400x900)
//
// Page errors and console errors are printed, and make the exit code 1.
// Example: node tools/look.js "http://localhost:5173/?warm=8000#seed=7" pool.png wait:500
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, ...steps] = process.argv.slice(2);
if (!url || !out) { console.error('usage: node tools/look.js <url> <out.png> [step ...]'); process.exit(2); }

const browser = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!browser) { console.error('No Edge or Chrome found; set BROWSER_PATH.'); process.exit(2); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'look-'));
const child = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--mute-audio', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows',
  // Keep out of the person's own browser life: without these, Edge signs a fresh profile in with
  // the Windows account and syncs their extensions into it.
  '--inprivate', '--incognito', '--disable-sync', '--disable-extensions', '--disable-component-extensions-with-background-pages',
  '--disable-features=msImplicitSignin,msEdgeImplicitSignIn,CalculateNativeWinOcclusion', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });

let problems = 0, ws = null, code = 0;
try {
  const port = await new Promise((res, rej) => {
    let err = '';
    const timer = setTimeout(() => rej(new Error('browser did not start')), 20000);
    child.stderr.on('data', (d) => {
      err += d;
      const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(err);
      if (m) { clearTimeout(timer); res(m[1]); }
    });
  });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('could not connect')); });

  let id = 0;
  const waiting = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const w = waiting.get(m.id);
      waiting.delete(m.id);
      if (m.error) w.rej(new Error(m.error.message)); else w.res(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      problems++;
      const d = m.params.exceptionDetails;
      console.error('page error:', d.exception?.description ?? d.text);
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      problems++;
      console.error('console error:', m.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => { waiting.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const shot = async (file) => {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(file, Buffer.from(data, 'base64'));
    console.log('saved', file);
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await size(1400, 900);
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Page.navigate', { url });
  await sleep(1500);
  for (const s of steps) {
    const at = s.indexOf(':'), kind = s.slice(0, at), arg = s.slice(at + 1);
    if (kind === 'wait') await sleep(Number(arg));
    else if (kind === 'click') await run(`(() => { const e = document.querySelector(${JSON.stringify(arg)}); if (!e) throw new Error('nothing matches ' + ${JSON.stringify(arg)}); e.click(); })()`);
    else if (kind === 'eval') console.log(await run(arg));
    else if (kind === 'until') {
      const end = Date.now() + 60000;
      while (!(await run(arg))) { if (Date.now() > end) throw new Error('timed out waiting for ' + arg); await sleep(100); }
    } else if (kind === 'shot') await shot(arg);
    else if (kind === 'size') { const [w, h] = arg.split('x').map(Number); await size(w, h); } else throw new Error('unknown step ' + s);
  }
  await shot(out);
  if (problems) code = 1;
} catch (e) {
  console.error(String(e.message ?? e));
  code = 1;
} finally {
  ws?.close();
  if (child.exitCode === null) { const gone = new Promise((r) => child.once('exit', r)); child.kill(); await Promise.race([gone, sleep(3000)]); }
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* a leftover temp profile is harmless */ }
}
process.exit(code);
