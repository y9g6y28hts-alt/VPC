// Render a set of frames as stills (one browser, many frames) and tile them
// into a labelled contact sheet for review.
// usage: node scripts/stills.mjs <CompositionId> <frames: 0,10,20 | 0-100:10> [scale=0.5] [name]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [comp, spec, scaleArg = '0.5', name = comp] = process.argv.slice(2);
const scale = Number(scaleArg);
const frames = spec.includes('-')
  ? (() => {
      const [range, step = '10'] = spec.split(':');
      const [a, b] = range.split('-').map(Number);
      const out = [];
      for (let f = a; f <= b; f += Number(step)) out.push(f);
      return out;
    })()
  : spec.split(',').map(Number);

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const outDir = path.join(root, 'out', 'stills', name);
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = process.env.BUNDLE ?? (await bundle({entryPoint: path.join(root, 'src/index.ts')}));
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser, browserExecutable, chromiumOptions: {gl: 'swangle'}});
for (const frame of frames) {
  const t0 = Date.now();
  await renderStill({
    composition, serveUrl, frame, scale, imageFormat: 'jpeg', jpegQuality: 92,
    output: path.join(outDir, `f${String(frame).padStart(4, '0')}.jpg`),
    puppeteerInstance: browser, browserExecutable, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 240000,
  });
  console.log(`frame ${frame} ${Date.now() - t0}ms`);
}
await browser.close({silent: true});
const cols = Math.min(6, frames.length);
const files = fs.readdirSync(outDir).filter((f) => f.endsWith('.jpg')).sort();
const label = path.join(outDir, 'labelled');
fs.mkdirSync(label);
for (const f of files) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(outDir, f), '-vf',
    `scale=270:-1,drawbox=x=0:y=0:w=64:h=22:color=black@0.7:t=fill,drawtext=fontfile=/usr/share/fonts/opentype/inter/Inter-Bold.otf:text=${f.slice(1, 5)}:x=6:y=4:fontsize=15:fontcolor=white`,
    path.join(label, f)]);
}
execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(label, '*.jpg'), '-vf',
  `tile=${cols}x${Math.ceil(files.length / cols)}:padding=4:color=0x808080`, '-frames:v', '1', path.join(root, 'out', 'stills', `${name}.jpg`)]);
console.log(path.join(root, 'out', 'stills', `${name}.jpg`));
