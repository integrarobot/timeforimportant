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

  // ---------------------------------------------------------------- desktop home
  // Headless Chrome on macOS can inherit "reduce motion"; test the animated path explicitly.
  await p.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await p.viewport(1440, 900);
  await p.goto(BASE + "/");
  await p.shot("desktop-home-top");

  const fonts = await p.eval(`(async () => { await document.fonts.ready;
    const h1 = getComputedStyle(document.querySelector('.hero-title')).fontFamily;
    const body = getComputedStyle(document.body).fontFamily;
    const loaded = [...document.fonts].filter(f => f.family.replace(/"/g,'') === 'Average').map(f => f.status);
    return { h1, body, averageFaces: loaded, averageCheck: document.fonts.check('16px Average') }; })()`);
  record("Hero heading font-family starts with Times New Roman", /^"?Times New Roman/.test(fonts.h1), fonts.h1);
  record("Average web font loaded (FontFace status)", fonts.averageFaces.includes("loaded"), JSON.stringify(fonts.averageFaces));

  const h1 = await p.eval(`(() => { const h = document.querySelector('h1'); return { label: h.querySelector('.visually-hidden').textContent, hidden: h.querySelector('.hero-visual').getAttribute('aria-hidden') }; })()`);
  record("Hero exposes stable accessible heading; rotation aria-hidden", h1.hidden === "true" && /Time for important/.test(h1.label), h1.label);

  // rotor sequence & layout stability
  const seq = await p.eval(`(async () => {
    const slot = document.querySelector('.rotor-current');
    const h = document.querySelector('.hero-title');
    const copy = document.querySelector('.hero-copy');
    const seen = []; const heights = new Set(); const tops = new Set();
    const t0 = performance.now();
    while (performance.now() - t0 < 11000) {
      const txt = slot.textContent;
      if (seen[seen.length - 1] !== txt) seen.push(txt);
      heights.add(Math.round(h.getBoundingClientRect().height));
      tops.add(Math.round(copy.getBoundingClientRect().top));
      await new Promise(r => setTimeout(r, 50));
    }
    return { seen, heights: [...heights], tops: [...tops] };
  })()`);
  record("Hero cycles dots → word → dots → next word", seq.seen.join("|").startsWith("...|clients|...|people|...|things"), seq.seen.join(" | "));
  record("Hero rotation causes no layout shift (desktop)", seq.heights.length === 1 && seq.tops.length === 1, `h1 heights ${seq.heights}, copy tops ${seq.tops}`);

  // catalog structure
  const cat = await p.eval(`(() => {
    const panels = [...document.querySelectorAll('[role=tabpanel]')];
    return {
      panels: panels.map(pn => ({ id: pn.id, cards: pn.querySelectorAll('.cat-card').length,
        examples: [...pn.querySelectorAll('.cat-card')].map(c => c.querySelectorAll('.examples a').length),
        arts: [...pn.querySelectorAll('.cat-art')].length })),
      nested: document.querySelectorAll('a a').length,
      tabs: [...document.querySelectorAll('[role=tab]')].map(t => t.textContent.trim()),
    }; })()`);
  record("Three browse tabs present", cat.tabs.length === 3, cat.tabs.join(", "));
  const counts = cat.panels.map((x) => x.cards).join("/");
  record("All categories in DOM: 10 departments / 10 businesses / 6 topics", counts === "10/10/6", counts);
  const allThree = cat.panels.every((x) => x.examples.every((n) => n === 3));
  record("Every category card has exactly three agent links", allThree, String(cat.panels.reduce((s, x) => s + x.examples.reduce((a, b) => a + b, 0), 0)) + " agent links");
  record("No nested anchors on home page", cat.nested === 0);

  const imgs = await p.eval(`(async () => { const all = [...document.images]; all.forEach(i => i.loading = 'eager');
    const t0 = performance.now(); while (all.some(i => !i.complete) && performance.now() - t0 < 8000) await new Promise(r => setTimeout(r, 100));
    return { total: all.length, broken: all.filter(i => !i.naturalWidth).map(i => i.src) }; })()`);
  record("All home page images load", imgs.broken.length === 0, `${imgs.total} images, broken: ${imgs.broken.length} ${imgs.broken.join(" ")}`);

  // tabs: click + keyboard
  await p.click("#tab-by-business");
  await sleep(200);
  let st = await p.eval(`({ sel: document.querySelector('[aria-selected=true]').id, hash: location.hash, vis: [...document.querySelectorAll('[role=tabpanel]')].filter(x => !x.hidden).map(x => x.id) })`);
  record("Clicking 'By business' tab shows that panel and updates hash", st.sel === "tab-by-business" && st.vis.join() === "by-business" && st.hash === "#by-business", JSON.stringify(st));
  await p.shot("desktop-home-by-business");
  await p.eval(`document.querySelector('#tab-by-business').focus()`);
  await p.key("ArrowRight", "ArrowRight", 39);
  st = await p.eval(`({ sel: document.querySelector('[aria-selected=true]').id, focus: document.activeElement.id })`);
  record("ArrowRight moves to 'Everyday work' tab with focus", st.sel === "tab-everyday-work" && st.focus === "tab-everyday-work", JSON.stringify(st));
  await p.key("Home", "Home", 36);
  st = await p.eval(`document.activeElement.id`);
  record("Home key returns to first tab", st === "tab-by-department", st);
  await p.key("End", "End", 35);
  st = await p.eval(`document.activeElement.id`);
  record("End key goes to last tab", st === "tab-everyday-work", st);
  await p.key("Tab", "Tab", 9);
  st = await p.eval(`document.activeElement.getAttribute('role') + '#' + document.activeElement.id`);
  record("Tab from tablist moves into the active panel", st === "tabpanel#everyday-work", st);

  // deep link to a tab (fresh document load)
  await p.goto("about:blank");
  await p.goto(BASE + "/#by-business");
  st = await p.eval(`document.querySelector('[aria-selected=true]').id`);
  record("Deep link /#by-business opens that tab", st === "tab-by-business", st);

  // keyboard from top of page
  await p.goto("about:blank");
  await p.goto(BASE + "/");
  const order = [];
  for (let i = 0; i < 6; i++) {
    await p.key("Tab", "Tab", 9);
    order.push(await p.eval(`(() => { const a = document.activeElement; const cs = getComputedStyle(a); return (a.textContent || a.value || a.id).trim().slice(0, 30) + ' [outline:' + cs.outlineStyle + ']'; })()`));
  }
  record("Keyboard order starts with skip link and nav; focus outline visible", /Skip to content/.test(order[0]) && order.every((o) => /outline:solid/.test(o)), order.join(" → "));
  await p.shot("desktop-focus-state");

  // click path: home → category → agent → availability → back
  await p.goto(BASE + "/library/");
  await p.goto(BASE + "/");
  let nav = p.waitFor("Page.loadEventFired");
  await p.click('#cat-people-hr .cat-card-title a');
  await nav; await sleep(200);
  let loc = await p.eval(`location.pathname + ' | ' + document.querySelector('h1').textContent + ' | ' + document.querySelectorAll('.breadcrumbs li').length`);
  record("Home → category page (People & HR)", loc.startsWith("/categories/people-hr/ | People & HR | 4"), loc);
  await p.shot("desktop-category-people-hr", true);
  nav = p.waitFor("Page.loadEventFired");
  await p.click('a[href="/agents/performance-reviews/"]');
  await nav; await sleep(200);
  const av = await p.eval(`({ path: location.pathname, h1: document.querySelector('h1').textContent,
    status: document.querySelector('.availability .status').textContent,
    action: document.querySelector('.availability .action-unavailable')?.textContent,
    downloads: document.querySelectorAll('a[download]').length,
    crumbs: [...document.querySelectorAll('.breadcrumbs li')].map(l => l.textContent).join(' / ') })`);
  record("Category → agent page with breadcrumbs", av.path === "/agents/performance-reviews/" && av.crumbs.endsWith("People & HR / Performance Reviews"), av.crumbs);
  record("Availability shows 'In development' / 'Package in development', no download link", av.status === "In development" && av.action === "Package in development" && av.downloads === 0, JSON.stringify(av));
  await p.shot("desktop-agent-performance-reviews", true);
  await p.click("details:nth-of-type(2) summary");
  await sleep(150);
  const open = await p.eval(`document.querySelectorAll('details[open]').length`);
  record("Agent page disclosure opens on click", open === 1);
  nav = p.waitFor("Page.loadEventFired");
  await p.eval(`history.back()`);
  await nav.catch(() => {}); await sleep(400);
  loc = await p.eval(`location.pathname`);
  record("Browser Back returns to category page", loc === "/categories/people-hr/", loc);

  // search
  await p.goto(BASE + "/search/?q=invoice");
  let s = await p.eval(`({ n: document.querySelectorAll('#search-results li').length, status: document.getElementById('search-status').textContent, names: [...document.querySelectorAll('#search-results h2')].map(h => h.textContent).slice(0, 5) })`);
  record("Search 'invoice' returns results", s.n > 0, `${s.status} ${s.names.join(", ")}`);
  await p.shot("desktop-search-invoice");
  await p.goto(BASE + "/search/?q=inbox%20zero");
  s = await p.eval(`document.querySelector('#search-results h2')?.textContent`);
  record("Search 'inbox zero' ranks Inbox Zero first", s === "Inbox Zero", s);
  await p.goto(BASE + "/search/?q=law%20firms");
  s = await p.eval(`[...document.querySelectorAll('#search-results h2')].map(h => h.textContent)`);
  record("Search by category name ('law firms') finds its agents", s.includes("Matter Intake") && s.includes("Law Firms"), s.join(", "));
  await p.goto(BASE + "/search/?q=zzqx");
  s = await p.eval(`({ hidden: document.getElementById('search-empty').hidden, status: document.getElementById('search-status').textContent })`);
  record("Search empty state shown for no matches", s.hidden === false, s.status);
  await p.shot("desktop-search-empty");
  // typing live
  await p.eval(`(() => { const i = document.getElementById('search-q'); i.value = 'meeting'; i.dispatchEvent(new Event('input')); })()`);
  await sleep(400);
  s = await p.eval(`({ n: document.querySelectorAll('#search-results li').length, url: location.search })`);
  record("Search updates while typing and keeps URL in sync", s.n > 0 && s.url === "?q=meeting", JSON.stringify(s));
  // home search form submits to /search/
  await p.goto(BASE + "/");
  nav = p.waitFor("Page.loadEventFired");
  await p.eval(`(() => { const i = document.getElementById('home-search'); i.value = 'contract'; i.form.requestSubmit(); })()`);
  await nav; await sleep(300);
  s = await p.eval(`({ path: location.pathname + location.search, n: document.querySelectorAll('#search-results li').length })`);
  record("Home search form submits to results route", s.path === "/search/?q=contract" && s.n > 0, JSON.stringify(s));

  // other pages
  for (const [path, name] of [["/library/", "desktop-library"], ["/how-it-works/", "desktop-how-it-works"], ["/nope/", null]]) {
    await p.goto(BASE + path);
    if (name) await p.shot(name, true);
  }

  // ---------------------------------------------------------------- reduced motion
  await p.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await p.goto(BASE + "/");
  const rm = await p.eval(`(async () => { const s = document.querySelector('.rotor-current'); const seen = new Set();
    const t0 = performance.now(); while (performance.now() - t0 < 4000) { seen.add(s.textContent); await new Promise(r => setTimeout(r, 100)); }
    return [...seen]; })()`);
  record("Reduced motion: words keep changing without blink or fade", rm.includes("clients") && rm.length > 1 && await p.eval(`getComputedStyle(document.querySelector('.rotor-current')).animationName === 'none' && getComputedStyle(document.querySelector('.rotor-current')).transitionDuration === '0s'`), rm.join(","));
  await p.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

  // ---------------------------------------------------------------- mobile 390
  await p.viewport(390, 844, true);
  const pages = ["/", "/library/", "/how-it-works/", "/search/?q=report", "/categories/management/",
    "/categories/accounting-tax-advisory/", "/categories/meetings-follow-ups/", "/agents/okr/",
    "/agents/subcontractor-document-tracker/", "/agents/inbox-zero/", "/404.html"];
  const overflow = [];
  for (const path of pages) {
    await p.goto(BASE + path);
    const w = await p.eval(`({ sw: document.documentElement.scrollWidth, iw: innerWidth })`);
    if (w.sw > w.iw) overflow.push(`${path} (${w.sw}>${w.iw})`);
  }
  record("No horizontal overflow at 390px on sampled pages", overflow.length === 0, overflow.join(", ") || `${pages.length} pages checked`);
  await p.goto(BASE + "/");
  await p.shot("mobile-home-top");
  const mseq = await p.eval(`(async () => { const h = document.querySelector('.hero-title'); const hs = new Set(); const t0 = performance.now();
    while (performance.now() - t0 < 7000) { hs.add(Math.round(h.getBoundingClientRect().height)); await new Promise(r => setTimeout(r, 50)); } return [...hs]; })()`);
  record("Hero rotation causes no layout shift (390px)", mseq.length === 1, `heights ${mseq}`);
  await p.shot("mobile-home-full", true);
  await p.goto(BASE + "/agents/okr/");
  await p.shot("mobile-agent-okr", true);
  await p.goto(BASE + "/categories/law-firms/");
  await p.shot("mobile-category-law-firms", true);

  // ---------------------------------------------------------------- desktop overflow on all pages
  await p.viewport(1440, 900);
  const all = await (await fetch(BASE + "/sitemap.xml")).text();
  const paths = [...all.matchAll(/<loc>https:\/\/timeforimportant\.com(.*?)<\/loc>/g)].map((m) => m[1]);
  const over2 = [];
  for (const path of paths) {
    await p.goto(BASE + path);
    const w = await p.eval(`document.documentElement.scrollWidth > innerWidth`);
    if (w) over2.push(path);
  }
  record("No horizontal overflow at 1440px on every page", over2.length === 0, `${paths.length} pages checked ${over2.join(", ")}`);
  await p.viewport(390, 844, true);
  const over3 = [];
  for (const path of paths) {
    await p.goto(BASE + path);
    const w = await p.eval(`document.documentElement.scrollWidth > innerWidth`);
    if (w) over3.push(path);
  }
  record("No horizontal overflow at 390px on every page", over3.length === 0, `${paths.length} pages checked ${over3.join(", ")}`);

  const errs = p.errors.filter((x) => !/favicon|404 \(File not found\)|\/nope\//.test(x));
  record("No JavaScript errors or failed requests in console", errs.length === 0, errs.slice(0, 5).join(" ; "));

  ws.close();
}

main().catch((e) => { record("Browser run crashed", false, e.stack); }).finally(() => {
  chrome.kill();
  writeFileSync(join(SHOTS, "..", "browser-results.json"), JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
});
