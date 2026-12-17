// Compositor 1920×1080: tarjetas de título y celular enmarcado con leyendas al costado.
// Cada cuadro se dibuja con una función del tiempo (determinista) y se captura.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const SEG = __dirname + '/seg';
const FPS = 30;

const PAGE = () => {
  const css = `
#__comp{position:fixed;inset:0;z-index:2147483647;background:#0c0c0b;color:#efebe4;overflow:hidden;font-family:var(--font-inter-tight),"Inter Tight",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#__comp *{box-sizing:border-box}
.vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 40%,rgba(179,146,101,.07),rgba(0,0,0,0) 55%),radial-gradient(140% 120% at 50% 120%,rgba(0,0,0,.6),rgba(0,0,0,0) 60%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(236,232,225,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(236,232,225,.035) 1px,transparent 1px);background-size:120px 120px;background-position:-1px -1px}
.card{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center}
.eye{font:400 18px/1 var(--font-jetbrains),ui-monospace,monospace;letter-spacing:.32em;text-transform:uppercase;color:#c9a86e}
.mask{overflow:hidden;display:block;padding:0 0 .08em}
.mask>span{display:inline-block;will-change:transform}
.word{font-family:var(--font-instrument),"Instrument Serif",Georgia,serif;font-weight:400;font-size:176px;line-height:.95;letter-spacing:-.01em;color:#f4f1ea}
.word em{font-style:italic;color:#c9a86e;margin-left:.12em}
.rule{width:420px;height:1px;background:linear-gradient(90deg,transparent,#b39265,transparent);margin:40px auto 34px;transform-origin:50% 50%}
.lede{font-size:27px;line-height:1.45;color:#cfc8bc;max-width:1100px;margin:0 auto}
.small{font-size:21px;line-height:1.5;color:#9d968a;max-width:1080px;margin:18px auto 0}
.list{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 14px;max-width:1240px;margin:28px auto 0}
.list span{font:400 17px/1 var(--font-jetbrains),ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;padding:13px 18px;border:1px solid rgba(201,168,110,.38);border-radius:999px;color:#e2d6c0}
.phone{position:absolute;top:50%;left:1240px;width:470px;height:1010px;margin:-505px 0 0 -235px;border-radius:64px;background:#191816;box-shadow:0 0 0 1px rgba(236,232,225,.12),0 40px 120px rgba(0,0,0,.65),inset 0 0 0 2px #2a2926}
.phone img{position:absolute;left:13px;top:13px;width:444px;height:984px;object-fit:cover;object-position:top;border-radius:52px;background:#0c0c0b}
.side{position:absolute;left:170px;top:50%;transform:translateY(-50%);width:760px}
.side .tag{font:400 16px/1 var(--font-jetbrains),ui-monospace,monospace;letter-spacing:.24em;text-transform:uppercase;color:#8f887c;margin-bottom:46px}
.cap .e{font:400 17px/1 var(--font-jetbrains),ui-monospace,monospace;letter-spacing:.22em;text-transform:uppercase;color:#c9a86e;margin-bottom:22px}
.cap .t{font-family:var(--font-instrument),"Instrument Serif",Georgia,serif;font-size:62px;line-height:1.06;letter-spacing:-.005em;color:#f4f1ea}
.cap .n{font-size:22px;line-height:1.45;color:#a9a296;margin-top:22px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const root = document.createElement('div'); root.id = '__comp'; document.body.appendChild(root);
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const eo = (x) => 1 - Math.pow(1 - clamp(x), 4);
  const eio = (x) => { x = clamp(x); return x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; };
  const seg = (t, a, d) => clamp((t - a) / d);
  window.__card = (kind, t, dur) => {
    if (!root.dataset.kind || root.dataset.kind !== kind) {
      root.dataset.kind = kind;
      const C = {
        open: `<div class="vig"></div><div class="grid"></div><div class="card"><div class="eye" id="e">Recorrido del showroom digital</div><div style="height:34px"></div><div class="mask word"><span id="w">MESSUTI<em>One</em></span></div><div class="rule" id="r"></div><p class="lede" id="l">Del sitio corporativo al edificio, cada nivel y cada unidad.</p><p class="small" id="s">Modelo conceptual de demostración. Edificio, unidades y cifras son ilustrativos hasta recibir los planos oficiales.</p></div>`,
        mobile: `<div class="vig"></div><div class="grid"></div><div class="card"><div class="eye" id="e">iPhone 13 emulado · gestos táctiles</div><div style="height:30px"></div><div class="mask word" style="font-size:150px"><span id="w">En el <em>celular</em></span></div><div class="rule" id="r"></div><p class="lede" id="l">La misma experiencia, pensada para la pantalla vertical.</p><p class="small" id="s" style="display:none"></p></div>`,
        end: `<div class="vig"></div><div class="grid"></div><div class="card"><div class="eye" id="e">Próximo paso</div><div style="height:30px"></div><div class="mask word" style="font-size:150px"><span id="w">MESSUTI<em>One</em></span></div><div class="rule" id="r"></div><p class="lede" id="l">Para pasar del modelo conceptual al edificio real hacen falta:</p><div class="list" id="s"><span>Planos oficiales</span><span>Renders</span><span>Fotos 360°</span><span>Tabla de unidades</span><span>Logo y marca oficiales</span></div><p class="small" id="x">Mientras tanto, todo dato no confirmado se muestra como «A confirmar» o «Demo».</p></div>`,
      };
      root.innerHTML = C[kind];
    }
    const $ = (id) => root.querySelector('#' + id);
    const out = 1 - eio(seg(t, dur - 0.7, 0.7));
    $('e').style.opacity = eo(seg(t, 0.15, 0.9)) * out; $('e').style.letterSpacing = (0.5 - 0.18 * eo(seg(t, 0.15, 1.4))) + 'em';
    $('w').style.transform = `translateY(${(1 - eo(seg(t, 0.35, 1.25))) * 105}%)`; $('w').parentElement.style.opacity = out;
    $('r').style.transform = `scaleX(${eio(seg(t, 0.2, 1.3))})`; $('r').style.opacity = out;
    $('l').style.opacity = eo(seg(t, 1.2, 0.9)) * out; $('l').style.transform = `translateY(${(1 - eo(seg(t, 1.2, 1.1))) * 14}px)`;
    const s = $('s'); if (s) { s.style.opacity = eo(seg(t, 1.7, 0.9)) * out; s.style.transform = `translateY(${(1 - eo(seg(t, 1.7, 1.1))) * 14}px)`; }
    const x = $('x'); if (x) x.style.opacity = eo(seg(t, 2.4, 0.9)) * out;
    root.style.opacity = eo(seg(t, 0, 0.35));
  };
  window.__phone = async (src, cap, t, frame, total) => {
    if (root.dataset.kind !== 'phone') {
      root.dataset.kind = 'phone';
      root.innerHTML = `<div class="vig"></div><div class="grid"></div><div class="side"><div class="tag">Celular · iPhone 13 emulado</div><div class="cap" id="c"><div class="e" id="ce"></div><div class="t" id="ct"></div><div class="n" id="cn"></div></div></div><div class="phone"><img id="im"></div>`;
    }
    const im = root.querySelector('#im');
    if (im.dataset.src !== src) { im.src = src; im.dataset.src = src; await im.decode().catch(() => {}); }
    const c = root.querySelector('#c');
    if (!cap) { c.style.opacity = 0; return; }
    if (c.dataset.k !== cap.text) { c.dataset.k = cap.text; root.querySelector('#ce').textContent = cap.eyebrow; root.querySelector('#ct').textContent = cap.text; root.querySelector('#cn').textContent = cap.note || ''; }
    const a = (frame - cap.start) / 30, b = (cap.end - frame) / 30;
    const k = Math.min(eo(a / 0.6), eo(b / 0.4));
    c.style.opacity = k; c.style.transform = `translateY(${(1 - eo(a / 0.7)) * 16}px)`;
  };
};

(async () => {
  const jobs = process.argv.slice(2);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  const p = await ctx.newPage();
  await p.goto('http://localhost:3100/es', { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(PAGE);
  await p.waitForTimeout(400);
  const cdp = await ctx.newCDPSession(p);
  const enc = (file) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-threads', '2', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const write = async (ff, buf) => { if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r)); };
  const shot = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 94 })).data, 'base64');
  for (const job of jobs) {
    const [kind, arg] = job.split(':');
    if (kind === 'card') {
      const dur = { open: 7.5, mobile: 3.8, end: 8.5 }[arg];
      const ff = enc(`${SEG}/c-${arg}.mp4`); const done = new Promise((r) => ff.on('close', r));
      for (let i = 0; i < Math.round(dur * FPS); i++) { await p.evaluate(([k, t, d]) => window.__card(k, t, d), [arg, i / FPS, dur]); await write(ff, await shot()); }
      ff.stdin.end(); await done; console.log('tarjeta', arg);
    } else if (kind === 'phone') {
      const meta = JSON.parse(fs.readFileSync(`${SEG}/${arg}/captions.json`, 'utf8'));
      const ff = enc(`${SEG}/${arg}.mp4`); const done = new Promise((r) => ff.on('close', r));
      for (let i = 0; i < meta.frames; i++) {
        const cap = meta.caps.find((c) => i >= c.start && i < (c.end ?? meta.frames)) || null;
        const capEnd = cap ? { ...cap, end: cap.end ?? meta.frames } : null;
        await p.evaluate(async ([src, c, f]) => window.__phone(src, c, 0, f), [`http://localhost:8822/${arg}/${String(i).padStart(5, '0')}.jpg`, capEnd, i]);
        await write(ff, await shot());
      }
      ff.stdin.end(); await done; console.log('celular', arg, meta.frames);
    }
  }
  await b.close();
})();
