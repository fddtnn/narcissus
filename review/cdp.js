// Minimal Chrome DevTools Protocol driver. Zero dependencies (Node 22+ ships WebSocket).
// Lives in review/, outside the deploy folder, so it never ships.
const { spawn } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9231;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function launch() {
  const dir = path.join(os.tmpdir(), 'aamal-cdp-' + Date.now());
  fs.mkdirSync(dir, { recursive: true });
  const proc = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars',
    '--remote-debugging-port=' + PORT, '--user-data-dir=' + dir,
    '--no-first-run', '--no-default-browser-check', '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore', detached: false });

  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try {
      const res = await fetch('http://127.0.0.1:' + PORT + '/json/version');
      if (res.ok) break;
    } catch (e) { /* not up yet */ }
  }
  return proc;
}

async function attach() {
  const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
  const page = list.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
    } else if (msg.method) {
      events.push(msg);
    }
  };

  function send(method, params) {
    return new Promise((resolve, reject) => {
      const mid = ++id;
      pending.set(mid, { resolve, reject });
      ws.send(JSON.stringify({ id: mid, method, params: params || {} }));
    });
  }

  async function evaluate(expr) {
    const r = await send('Runtime.evaluate', {
      expression: expr, awaitPromise: true, returnByValue: true
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' +
      (r.exceptionDetails.exception && r.exceptionDetails.exception.description || ''));
    return r.result.value;
  }

  async function goto(url) {
    await send('Page.navigate', { url });
    for (let i = 0; i < 80; i++) {
      await sleep(150);
      const st = await evaluate('document.readyState');
      if (st === 'complete') break;
    }
    await sleep(500);
  }

  async function shot(file, opts) {
    const r = await send('Page.captureScreenshot', Object.assign({ format: 'png' }, opts || {}));
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    return file;
  }

  async function metrics(w, h, mobile) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile
    });
  }

  async function touch(enabled) {
    await send('Emulation.setTouchEmulationEnabled', { enabled: !!enabled, maxTouchPoints: 5 });
  }

  return { send, evaluate, goto, shot, metrics, touch, events, sleep,
           close: () => ws.close() };
}

module.exports = { launch, attach, sleep, PORT };
