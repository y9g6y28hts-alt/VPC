// Render the procedural photographic plates used by the concept interfaces.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const names = ['dunes', 'plaster', 'sea', 'stone', 'steps'];
const out = path.join(root, 'public', 'plates');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const opts = {browserExecutable, chromiumOptions: {gl: 'swangle'}};
const browser = await openBrowser('chrome', opts);
const composition = await selectComposition({serveUrl, id: 'Plates', puppeteerInstance: browser, ...opts});
for (let i = 0; i < names.length; i++) {
  await renderStill({composition, serveUrl, frame: i, imageFormat: 'jpeg', jpegQuality: 93, output: path.join(out, `${names[i]}.jpg`), puppeteerInstance: browser, ...opts});
  console.log(names[i]);
}
await browser.close({silent: true});
