/**
 * Genera las imágenes fijas del MODELO CONCEPTUAL con el propio motor 3D del showroom.
 * Requiere el servidor de desarrollo (`npm run dev`) y Playwright con Chromium.
 *   node scripts/render-stills.mjs [http://localhost:3100] [filtro]
 * Salida: public/renders/*.webp (imágenes ilustrativas, no son renders de MESSUTI ONE).
 */
import { createRequire } from "node:module";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

// Playwright puede estar instalado globalmente (NODE_PATH): se carga con require.
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] ?? "http://localhost:3100";
const filter = process.argv[3] ?? "";
const out = path.resolve("public/renders");
mkdirSync(out, { recursive: true });

const mid = 34;
const jobs = [
  ...["day", "dusk", "night"].map((p) => ({ name: `tower-${p}`, w: 1920, h: 1080, expr: `lab.towerFit("${p}", { yaw: 0.72, pitch: 0.12, ty: ${mid}, tx: 0, tz: 0 }, 1.2, -0.04)` })),
  { name: "story-hero", w: 1920, h: 1080, expr: `lab.towerFit("dusk", { yaw: 0.58, pitch: -0.05, ty: 34, tx: 0, tz: 0 }, 1.25, 0.17)` },
  { name: "story-hero-portrait", w: 900, h: 1600, q: 82, expr: `lab.towerFit("dusk", { yaw: 0.58, pitch: -0.05, ty: 24, tx: 0, tz: 0 }, 1.5, 0)` },
  { name: "tower-close", w: 1600, h: 1000, expr: `lab.tower("dusk", { yaw: 0.22, pitch: 0.05, dist: 60, ty: 56, tx: 0, tz: 0 }, 0)` },
  { name: "a-maquette-clay", w: 1600, h: 1000, expr: `lab.unit("A", { mode: "model", orbit: { yaw: -0.7, pitch: 0.9 }, fit: 1.08, clay: 1 })` },
  { name: "a-maquette", w: 1600, h: 1000, expr: `lab.unit("A", { mode: "model", orbit: { yaw: -0.7, pitch: 0.9 }, fit: 1.08, clay: 0 })` },
  { name: "c-maquette", w: 1600, h: 1000, expr: `lab.unit("C", { mode: "model", orbit: { yaw: -0.7, pitch: 0.9 }, fit: 1.08, clay: 0 })` },
  ...["living", "dining", "kitchen", "balcony", "bed1", "bath1", "bed2"].map((id) => ({ name: `a-${id}`, w: 1600, h: 1000, thumb: `tour-a-${id}`, expr: `lab.point("A", "${id}", ${id.startsWith("bath") ? 76 : 62})` })),
  ...["living", "dining", "kitchen", "balcony", "bed1", "bed2", "bed3"].map((id) => ({ name: `c-${id}`, w: 1600, h: 1000, thumb: `tour-c-${id}`, expr: `lab.point("C", "${id}", 62)` })),
].filter((j) => j.name.includes(filter));

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const job of jobs) {
  const scale = 1.5;
  const page = await browser.newPage({ viewport: { width: job.w, height: job.h }, deviceScaleFactor: 1 });
  await page.goto(`${base}/es/render-lab?q=high&pr=${scale}`, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(() => !!window.__lab, null, { timeout: 120000 });
  const t0 = Date.now();
  const data = await page.evaluate(`(async () => { const lab = window.__lab; ${job.expr}; await new Promise(r => setTimeout(r, 200)); return lab.png(); })()`);
  const buf = Buffer.from(data.split(",")[1], "base64");
  await sharp(buf).resize(job.w, job.h).webp({ quality: job.q ?? 80 }).toFile(path.join(out, `${job.name}.webp`));
  if (job.thumb) await sharp(buf).resize(320, 200).webp({ quality: 74 }).toFile(path.join(out, `${job.thumb}.webp`));
  console.log(job.name, `${Date.now() - t0} ms`);
  await page.close();
}
await browser.close();
