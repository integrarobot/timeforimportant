// Browser verification for the built site, using headless Google Chrome via
// the DevTools protocol. No npm packages: Node >= 22 (global WebSocket/fetch).
//
//   python3 -m http.server 8765 --directory dist     (in another terminal)
//   node tests/browser_check.mjs http://127.0.0.1:8765 verification/screenshots
//
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:8765";
const SHOTS = process.argv[3] || "verification/screenshots";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9333;
mkdirSync(SHOTS, { recursive: true });

const results = [];
function record(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "tfi-chrome-"));
const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "about:blank",
], { stdio: "ignore" });

async function waitForChrome() {
  for (let i = 0; i < 50; i++) {
    try { return await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch { await sleep(200); }
  }
  throw new Error("Chrome did not start");
}

class Page {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = [];
    this.errors = [];
    ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id); this.pending.delete(msg.id);
        msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
      } else if (msg.method) {
        if (msg.method === "Runtime.exceptionThrown") this.errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
        if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") this.errors.push(msg.params.args.map((a) => a.value).join(" "));
        if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") this.errors.push(msg.params.entry.text + " " + (msg.params.entry.url || ""));
        this.listeners.forEach((l) => l(msg));
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  waitFor(method, ms = 15000) {
    return new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error("timeout " + method)), ms);
      const l = (msg) => { if (msg.method === method) { clearTimeout(t); this.listeners = this.listeners.filter((x) => x !== l); res(msg.params); } };
      this.listeners.push(l);
    });
  }
  async goto(url) {
    const p = this.waitFor("Page.loadEventFired");
    await this.send("Page.navigate", { url });
    await p;
    await sleep(250);
  }
  async eval(expr) {
    const r = await this.send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "eval error");
    return r.result.value;
  }
  async viewport(width, height, mobile = false) {
    await this.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
  }
  async shot(name, full = false) {
    let clip;
    if (full) {
      const m = await this.send("Page.getLayoutMetrics");
      const s = m.cssContentSize || m.contentSize;
      clip = { x: 0, y: 0, width: s.width, height: Math.min(s.height, 9000), scale: 1 };
    }
    const r = await this.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full, ...(clip ? { clip } : {}) });
    writeFileSync(join(SHOTS, name + ".png"), Buffer.from(r.data, "base64"));
  }
  async key(key, code, keyCode, modifiers = 0) {
    await this.send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: keyCode, modifiers });
    await this.send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: keyCode, modifiers });
    await sleep(60);
  }
  async click(selector) {
    const box = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.scrollIntoView({block:'center', behavior:'instant'}); const r = el.getBoundingClientRect(); return {x:r.x + r.width/2, y:r.y + r.height/2}; })()`);
    await sleep(100);
    for (const type of ["mousePressed", "mouseReleased"]) {
      await this.send("Input.dispatchMouseEvent", { type, x: box.x, y: box.y, button: "left", clickCount: 1 });
    }
  }
}

async function main() {
  await waitForChrome();
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  const p = new Page(ws);
  await p.send("Page.enable"); await p.send("Runtime.enable"); await p.send("Log.enable");
  const ids = ["audit-firms", "valuation-firms", "architecture-engineering", "inspection-companies", "notary-offices"];
  const names = ["Audit Firms", "Valuation Firms", "Engineering Firms", "Inspection Companies", "Notary Offices"];
  await p.viewport(1440, 900);
  await p.goto(BASE + "/");
  const focus = await p.eval(`({cards: [...document.querySelectorAll('[data-primary-categories] > article')].map(x => x.id.replace('cat-', '')), nav: [...document.querySelectorAll('.firm-nav a')].map(x => x.textContent), tabs: document.querySelectorAll('[role=tab]').length})`);
  record("Five primary firms lead the home page", JSON.stringify(focus.cards) === JSON.stringify(ids), focus.cards.join(", "));
  record("Five firms lead navigation", JSON.stringify(focus.nav) === JSON.stringify(names), focus.nav.join(", "));
  record("General directory tabs no longer lead home", focus.tabs === 0);
  const fonts = await p.eval(`(async () => { await document.fonts.ready; return {heading: getComputedStyle(document.querySelector('.hero-title')).fontFamily, body: getComputedStyle(document.body).fontFamily}; })()`);
  record("Existing typography is preserved", /Times New Roman/.test(fonts.heading) && /Average/.test(fonts.body), JSON.stringify(fonts));
  await p.eval(`(async () => { [...document.images].forEach(x => x.loading='eager'); while ([...document.images].some(x => !x.complete)) await new Promise(r=>setTimeout(r,50)); })()`);
  record("Home artwork loads", await p.eval(`[...document.images].every(x=>x.naturalWidth>0)`));
  await p.shot("desktop-home", true);
  await p.click('.firm-nav a[href="/categories/notary-offices/"]');
  await sleep(350);
  record("Primary navigation opens notaries", await p.eval(`location.pathname==='/categories/notary-offices/'`));
  record("Current firm is indicated", await p.eval(`document.querySelector('.firm-nav [aria-current="page"]').textContent==='Notary Offices'`));
  await p.goto(BASE + "/library/");
  record("Secondary directory starts collapsed", await p.eval(`!document.querySelector('.secondary-directory').open`));
  await p.click('.secondary-directory > summary');
  record("Secondary directory expands", await p.eval(`document.querySelector('.secondary-directory').open`));
  await p.goto(BASE + "/library/#by-department");
  record("Earlier anchors open the secondary directory", await p.eval(`document.querySelector('.secondary-directory').open && document.querySelector('#cat-management').getBoundingClientRect().height>0`));
  for (const id of ids) {
    await p.goto(BASE + "/categories/" + id + "/");
    const category = await p.eval(`({count:document.querySelectorAll('.agent-row').length, current:document.querySelector('.firm-nav [aria-current="page"]').textContent, nested:document.querySelectorAll('a a').length})`);
    record(`${id} category remains navigable`, category.count >= 10 && category.nested === 0, JSON.stringify(category));
  }
  await p.goto(BASE + "/agents/inspection-request-intake/");
  record("New inspection listing remains in development", await p.eval(`!!document.querySelector('.status--in-development') && !document.querySelector('.availability,[data-workflow-feature]')`));
  await p.goto(BASE + "/search/?q=inspection");
  record("Inspection proposals can be searched", await p.eval(`[...document.querySelectorAll('#search-results h2')].some(x=>x.textContent==='Inspection Request Intake')`));
  await p.goto('about:blank'); await p.goto(BASE + '/');
  await p.key('Tab','Tab',9);
  record("Keyboard navigation starts with skip link", await p.eval(`document.activeElement.textContent==='Skip to content'`));
  const paths = ['/', '/library/', ...ids.map(id=>'/categories/'+id+'/'), '/agents/inspection-request-intake/', '/agents/inbox-zero/', '/how-it-works/'];
  for (const width of [1440, 768, 390, 320]) {
    await p.viewport(width, 900, width < 500);
    for (const url of paths) {
      await p.goto(BASE + url);
      record(`${url} fits ${width}px`, await p.eval(`document.documentElement.scrollWidth <= innerWidth`));
    }
    if (width === 390) { await p.goto(BASE + '/'); await p.shot('mobile-home', true); }
  }
  record("No browser errors", p.errors.length === 0, p.errors.slice(0,5).join(' ; '));
  ws.close();
}

main().catch((e) => { record("Browser run crashed", false, e.stack); }).finally(() => {
  chrome.kill();
  writeFileSync(join(SHOTS, "..", "browser-results.json"), JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
});
