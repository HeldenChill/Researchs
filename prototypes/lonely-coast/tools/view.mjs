// Screenshots and page checks in a separate headless Chrome. Start the dev server first.
//   SIZE=1280x720 node tools/view.mjs jobs.json [output folder]
// jobs.json: [{ "url": "http://localhost:5190/?seed=1", "name": "start", "wait": 3000,
//   "steps": [{ "js": "lonely.stage.sun.intensity = 0" }, { "key": "KeyW", "ms": 2000 }, { "shot": "sun-off" }] }]
import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const jobs = JSON.parse(readFileSync(process.argv[2])); const out = process.argv[3] ?? join(tmpdir(), 'lonely-coast-shots'); mkdirSync(out, { recursive: true });
const prof = mkdtempSync(join(tmpdir(), 'lc-')); const port = 9400 + Math.floor(Math.random() * 400);
const [W, H] = (process.env.SIZE ?? '1920x1080').split('x');
const p = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--no-first-run', '--use-angle=d3d11', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const zz = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let list; for (let i = 0; i < 60 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await zz(250); } }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)(d); wait.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') console.log('EXC', d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type !== 'debug') console.log('CON', d.params.type, d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 1500)); };
  const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r.result.exceptionDetails ? r.result.exceptionDetails.exception.description : r.result.result.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false });
  const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); writeFileSync(join(out, n + '.jpg'), Buffer.from(r.result.data, 'base64')); console.log('shot', join(out, n + '.jpg')); };
  for (const j of jobs) {
    await send('Page.navigate', { url: j.url }); await zz(j.wait ?? 2000);
    for (const s of j.steps ?? []) {
      if (s.js) console.log(j.name, await js(s.js));
      if (s.key) { for (const k of s.key.split('+')) await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', code: k, key: k }); await zz(s.ms); if (!s.hold) for (const k of s.key.split('+')) await send('Input.dispatchKeyEvent', { type: 'keyUp', code: k, key: k }); }
      if (s.click) { for (const type of ['mousePressed','mouseReleased']) await send('Input.dispatchMouseEvent',{type,x:600,y:400,button:'left',clickCount:1}); await zz(600); for (let i=1;i<=10;i++) await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:600+i*20,y:400}); }
      if (s.ms && !s.key) await zz(s.ms);
      if (s.shot) await shot(s.shot);
    }
    if (j.name && !j.noshot) await shot(j.name);
  }
  ws.close();
} finally { p.kill(); await zz(800); try { rmSync(prof, { recursive: true, force: true }); } catch {} }
