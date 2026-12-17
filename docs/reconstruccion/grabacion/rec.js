// Grabador cuadro a cuadro: reloj falso de Playwright (JS, rAF, timers) + animaciones CSS/WAAPI
// sincronizadas al mismo reloj. Cada cuadro avanza exactamente 1/FPS s, sin importar cuánto tarde el render.
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');

const FPS = 30, STEP = 1000 / FPS;
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

const initScript = () => {
  // Sincroniza todas las animaciones CSS y WAAPI con el reloj falso.
  window.__syncAnims = () => {
    const now = performance.now();
    for (const a of document.getAnimations()) {
      if (a.__t0 === undefined) { a.__t0 = now; try { a.pause(); } catch (e) {} }
      if (a.__done) continue;
      const t = now - a.__t0;
      let end = Infinity;
      try { end = a.effect.getComputedTiming().endTime; } catch (e) {}
      if (isFinite(end) && t >= end) { a.__done = true; try { a.currentTime = end; a.finish(); } catch (e) {} }
      else { try { a.currentTime = t; } catch (e) {} }
    }
  };
  const add = () => {
    if (document.getElementById('__cur')) return;
    const st = document.createElement('style');
    st.textContent = `
#__cur{position:fixed;left:0;top:0;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;border:1.5px solid #fff;background:rgba(179,146,101,.32);box-shadow:0 0 0 1px rgba(0,0,0,.35),0 4px 14px rgba(0,0,0,.25);z-index:2147483647;pointer-events:none;transition:transform .18s cubic-bezier(.2,.7,.2,1),opacity .3s;opacity:0}
#__cur.on{opacity:1}#__cur.down{transform:scale(.72)}#__cur.touch{width:34px;height:34px;margin:-17px 0 0 -17px;background:rgba(255,255,255,.28)}
#__cap{position:fixed;left:32px;bottom:30px;max-width:min(640px,calc(100vw - 64px));padding:16px 22px 17px;border-radius:14px;background:rgba(13,12,11,.84);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(236,232,225,.14);color:#efebe4;z-index:2147483646;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .5s cubic-bezier(.2,.7,.2,1),transform .6s cubic-bezier(.2,.7,.2,1);font-family:var(--font-inter-tight),"Inter Tight",Inter,system-ui,sans-serif}
#__cap.on{opacity:1;transform:none}
#__cap.r{left:auto;right:32px}#__cap.t{bottom:auto;top:96px}#__cap.m{bottom:auto;top:50%;transform:translateY(calc(-50% + 10px))}#__cap.m.on{transform:translateY(-50%)}#__cap.w{max-width:520px}
#__cap b{display:block;font:500 12px/1.2 var(--font-jetbrains),ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#c9a86e;margin-bottom:8px}
#__cap span{display:block;font-size:21px;line-height:1.32;font-weight:400;letter-spacing:-.005em}
#__cap i{display:block;font-style:normal;font-size:14.5px;line-height:1.4;color:#b9b2a6;margin-top:7px}
.__m #__cap{left:14px;right:14px;bottom:18px;max-width:none;padding:12px 15px 13px;border-radius:12px}
.__m #__cap span{font-size:16px}.__m #__cap b{font-size:10.5px;margin-bottom:6px}.__m #__cap i{font-size:12.5px}`;
    document.documentElement.appendChild(st);
    const c = document.createElement('div'); c.id = '__cur'; document.documentElement.appendChild(c);
    const cap = document.createElement('div'); cap.id = '__cap'; document.documentElement.appendChild(cap);
    const pos = sessionStorage.getItem('__pos');
    const mv = (x, y) => { c.style.left = x + 'px'; c.style.top = y + 'px'; sessionStorage.setItem('__pos', JSON.stringify([x, y])); };
    if (pos) { const [x, y] = JSON.parse(pos); mv(x, y); }
    if (sessionStorage.getItem('__curOn') === '1') c.classList.add('on');
    if (sessionStorage.getItem('__mobile') === '1') { document.documentElement.classList.add('__m'); c.classList.add('touch'); }
    addEventListener('mousemove', e => mv(e.clientX, e.clientY), true);
    addEventListener('pointermove', e => mv(e.clientX, e.clientY), true);
    addEventListener('pointerdown', e => { mv(e.clientX, e.clientY); c.classList.add('down'); }, true);
    addEventListener('pointerup', () => c.classList.remove('down'), true);
    window.__cursor = (on) => { c.classList.toggle('on', on); sessionStorage.setItem('__curOn', on ? '1' : '0'); };
    window.__setCaption = (eyebrow, text, note, where) => {
      if (!text) { cap.classList.remove('on'); return; }
      cap.className = '';
      cap.innerHTML = '';
      const e = document.createElement('b'); e.textContent = eyebrow || ''; if (eyebrow) cap.appendChild(e);
      const s = document.createElement('span'); s.textContent = text; cap.appendChild(s);
      if (note) { const n = document.createElement('i'); n.textContent = note; cap.appendChild(n); }
      cap.removeAttribute('style');
      if (where) where.split(' ').forEach(w => { const m = /^y(\d+)$/.exec(w); if (m) { cap.style.top = m[1] + 'px'; cap.style.bottom = 'auto'; } else if (w) cap.classList.add(w); });
      void cap.offsetWidth; cap.classList.add('on');
    };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
};

class Recorder {
  constructor({ out, mobile = false, dpr = 1.5, base = 'http://localhost:3100' }) {
    this.out = out; this.mobile = mobile; this.dpr = dpr; this.base = base;
    this.frames = 0; this.cap = null; this.capFrame = 0; this.capMin = 0; this.errs = [];
    this.mouse = mobile ? [195, 600] : [640, 400];
  }
  async start() {
    this.browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-gpu-compositing', ...(process.env.EXTRA ? process.env.EXTRA.split(' ') : [])] });
    const opts = this.mobile
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 };
    this.ctx = await this.browser.newContext({ ...opts, reducedMotion: 'no-preference', locale: 'es-PY' });
    await this.ctx.addInitScript(initScript);
    if (this.mobile) await this.ctx.addInitScript(() => sessionStorage.setItem('__mobile', '1'));
    await this.ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    this.page = await this.ctx.newPage();
    this.page.on('pageerror', e => this.errs.push(e.message));
    // Reloj congelado: el tiempo de la página solo avanza con fastForward (1/30 s por cuadro),
    // nunca con el tiempo real que tarda en dibujarse cada cuadro.
    await this.page.clock.install({ time: new Date('2026-12-17T18:30:00-03:00') });
    await this.page.clock.pauseAt(new Date('2026-12-17T18:30:01-03:00'));
    this.cdp = await this.ctx.newCDPSession(this.page);
  }
  // ----- salida
  open(name) {
    this.close();
    if (this.mobile) { require('fs').mkdirSync(`${this.out}/${name}`, { recursive: true }); this.segFrames = 0; this.segName = name; this.capLog = []; return; }
    const file = `${this.out}/${name}.mp4`;
    this.ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-threads', '2', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    this.segFrames = 0; this.segName = name;
    this.ffDone = new Promise(r => this.ff.on('close', r));
  }
  close() {
    if (this.mobile && this.segName) { this.logCaption(null); require('fs').writeFileSync(`${this.out}/${this.segName}/captions.json`, JSON.stringify({ frames: this.segFrames, caps: this.capLog || [] })); }
    if (this.ff) { this.ff.stdin.end(); const d = this.ffDone; this.ff = null; return d; } }
  async shot() {
    const buf = this.mobile ? await this.page.screenshot({ type: 'jpeg', quality: 90 })
      : Buffer.from((await this.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true })).data, 'base64');
    if (this.mobile) { require('fs').writeFileSync(`${this.out}/${this.segName}/${String(this.segFrames).padStart(5, '0')}.jpg`, buf); this.frames++; this.segFrames++; return; }
    if (!this.ff.stdin.write(buf)) await new Promise(r => this.ff.stdin.once('drain', r));
    this.frames++; this.segFrames++;
  }
  async tick() { await this.page.clock.fastForward(STEP); await this.page.evaluate(() => window.__syncAnims && window.__syncAnims()).catch(() => {}); }
  async frame() { await this.tick(); await this.shot(); }
  async hold(sec) { const n = Math.round(sec * FPS); for (let i = 0; i < n; i++) await this.frame(); }
  // Avanza el reloj sin grabar (cargas), hasta que se cumpla la condición.
  async settle(cond, maxSec = 20, minSec = 0) {
    let t = 0;
    for (;;) {
      await this.tick(); await this.page.waitForTimeout(15); t += STEP / 1000;
      if (t >= minSec && (!cond || await this.page.evaluate(cond).catch(() => false))) break;
      if (t > maxSec) { console.log('settle timeout', String(cond).slice(0, 80)); break; }
    }
  }
  async until(cond, maxSec = 12) { // graba hasta que se cumpla
    let t = 0;
    while (!(await this.page.evaluate(cond).catch(() => false))) { await this.frame(); t += 1 / FPS; if (t > maxSec) { console.log('until timeout', String(cond).slice(0, 80)); break; } }
  }
  // ----- textos
  readTime(text, note) { const n = (text || '').length + (note || '').length * 0.7; return Math.max(4.8, 2.2 + n * 0.078); }
  logCaption(c) { if (!this.capLog) return; const last = this.capLog[this.capLog.length - 1]; if (last && last.end == null) last.end = this.segFrames; if (c) this.capLog.push({ ...c, start: this.segFrames }); }
  async caption(eyebrow, text, note, where = '') {
    await this.waitCaption();
    if (this.mobile) this.logCaption(text ? { eyebrow, text, note: note || '' } : null);
    else {
      // fundido: si ya hay un rótulo visible, primero se apaga y después entra el nuevo
      const shown = await this.page.evaluate(() => !!document.querySelector('#__cap.on')).catch(() => false);
      if (shown && text) { await this.page.evaluate(() => window.__setCaption('', '')); await this.hold(0.45); }
      await this.page.evaluate(([a, b, c, d]) => window.__setCaption && window.__setCaption(a, b, c, d), [eyebrow, text, note || '', where]);
    }
    this.capFrame = this.frames; this.capMin = text ? this.readTime(text, note) : 0;
  }
  async waitCaption() { const left = this.capMin - (this.frames - this.capFrame) / FPS; if (left > 0) await this.hold(left); this.capMin = 0; }
  async uncaption() { await this.waitCaption(); if (this.mobile) this.logCaption(null); else await this.page.evaluate(() => window.__setCaption && window.__setCaption('', '')); }
  async cursor(on) { await this.page.evaluate((on) => window.__cursor && window.__cursor(on), on); }
  // ----- puntero
  async moveTo(x, y, sec = 0.9) {
    const [x0, y0] = this.mouse; const n = Math.max(1, Math.round(sec * FPS));
    const d = Math.hypot(x - x0, y - y0); if (d < 2) { this.mouse = [x, y]; return; }
    // curva suave con un leve arco, como una mano
    const nx = -(y - y0) / d, ny = (x - x0) / d, arc = Math.min(60, d * 0.12);
    for (let i = 1; i <= n; i++) {
      const p = ease(i / n), b = Math.sin(Math.PI * p) * arc;
      const px = x0 + (x - x0) * p + nx * b, py = y0 + (y - y0) * p + ny * b;
      await this.page.mouse.move(px, py); await this.frame();
    }
    this.mouse = [x, y];
  }
  async box(sel, { scroll = true } = {}) {
    const l = this.page.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: 8000 });
    let b = await l.boundingBox(); const vh = this.mobile ? 844 : 900;
    if (scroll && b && (b.y < 70 || b.y + b.height > vh - 40)) {
      const inScroller = await l.evaluate((e) => { let p = e.parentElement; while (p && p !== document.body) { const o = getComputedStyle(p).overflowY; if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return true; p = p.parentElement; } return false; });
      if (!inScroller) { const y0 = await this.page.evaluate(() => scrollY); await this.scrollTo(Math.max(0, y0 + b.y - vh * 0.42)); }
      else { await l.evaluate((e) => e.scrollIntoView({ block: 'center' })); await this.hold(0.3); }
      b = await l.boundingBox();
    }
    return b;
  }
  async moveToSel(sel, sec) { const b = await this.box(sel); const x = b.x + b.width / 2, y = b.y + b.height / 2; await this.moveTo(x, y, sec ?? Math.min(1.3, 0.55 + Math.hypot(x - this.mouse[0], y - this.mouse[1]) / 1100)); return b; }
  async click(sel, { pre = 0.25, post = 0.2 } = {}) {
    if (this.mobile) return this.tap(sel);
    await this.moveToSel(sel); await this.hold(pre);
    await this.page.mouse.down(); await this.hold(0.1); await this.page.mouse.up(); await this.frame();
    await this.hold(post);
  }
  async tap(sel) {
    const b = await this.box(sel); const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await this.moveTo(x, y, 0.5); await this.hold(0.15);
    await this.page.touchscreen.tap(x, y); await this.hold(0.3);
  }
  async drag(x1, y1, x2, y2, sec = 1.2) {
    await this.moveTo(x1, y1, 0.6); await this.page.mouse.down(); await this.hold(0.1);
    const n = Math.round(sec * FPS);
    for (let i = 1; i <= n; i++) { const p = ease(i / n); await this.page.mouse.move(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p); await this.frame(); }
    this.mouse = [x2, y2]; await this.page.mouse.up(); await this.frame();
  }
  async wheel(dy, sec = 0.8, x, y) { // rueda en pasos pequeños y suaves
    if (x != null) await this.moveTo(x, y, 0.4);
    const n = Math.round(sec * FPS); let done = 0;
    for (let i = 1; i <= n; i++) { const target = dy * easeOut(i / n); const d = Math.round(target - done); if (d) await this.page.mouse.wheel(0, d); done += d; await this.frame(); }
  }
  // Desplaza la página hasta y (px) con aceleración y frenado.
  async scrollTo(y, sec) {
    const y0 = await this.page.evaluate(() => scrollY); const d = y - y0; if (Math.abs(d) < 2) return;
    sec = sec ?? Math.min(3.2, 0.9 + Math.abs(d) / 700);
    const n = Math.round(sec * FPS);
    for (let i = 1; i <= n; i++) { await this.page.evaluate((v) => scrollTo(0, v), y0 + d * ease(i / n)); await this.frame(); }
  }
  async scrollToSel(sel, offset = 120, sec) { const y = await this.page.evaluate(([s, o]) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY - o : scrollY; }, [sel, offset]); await this.scrollTo(Math.max(0, y), sec); }
  async goto(path, ready, minSec = 0.5) { await this.page.goto(this.base + path, { waitUntil: 'domcontentloaded' }); await this.settle(ready, 40, minSec); }
  async safe(label, fn) { try { await fn(); } catch (e) { console.log('FALLO', label, e.message.split('\n')[0]); this.errs.push('accion: ' + label); } }
  async typeText(sel, text, cps = 14) {
    await this.page.locator(sel).first().focus();
    for (const ch of text) { await this.page.keyboard.type(ch); await this.hold(1 / cps); }
  }
  async finish() { await this.close(); await this.browser.close(); }
}
module.exports = { Recorder, FPS };
