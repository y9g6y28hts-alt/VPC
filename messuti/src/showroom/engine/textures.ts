import * as THREE from "three";

/**
 * Texturas procedurales (canvas). No se usa ninguna imagen externa:
 * todo el material visual del modelo conceptual se genera en el navegador.
 */

export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cache = new Map<string, THREE.Texture>();

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement, opts: { repeat?: [number, number]; srgb?: boolean } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) t.repeat.set(...opts.repeat);
  t.anisotropy = 8;
  return t;
}

function memo(key: string, make: () => THREE.Texture) {
  const hit = cache.get(key);
  if (hit) return hit;
  const t = make();
  cache.set(key, t);
  return t;
}

/** Ruido fino para dar grano a superficies lisas. */
function grain(g: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number) {
  const img = g.getImageData(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] = Math.max(0, Math.min(255, img.data[i]! + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1]! + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2]! + n));
  }
  g.putImageData(img, 0, 0);
}

/** Piso de roble en tablas largas (1 repetición = 2 m × 2 m). */
export const oakFloor = () =>
  memo("oak", () => {
    const S = 1024;
    const [c, g] = canvas(S, S);
    const r = rng(11);
    const boards = 10;
    const bw = S / boards;
    for (let i = 0; i < boards; i++) {
      let y = -r() * S;
      while (y < S) {
        const len = S * (0.45 + r() * 0.55);
        const base = 178 + r() * 26;
        const grd = g.createLinearGradient(i * bw, 0, (i + 1) * bw, 0);
        grd.addColorStop(0, `rgb(${base},${base * 0.8},${base * 0.6})`);
        grd.addColorStop(0.5, `rgb(${base + 8},${(base + 8) * 0.81},${(base + 8) * 0.61})`);
        grd.addColorStop(1, `rgb(${base - 4},${(base - 4) * 0.79},${(base - 4) * 0.59})`);
        g.fillStyle = grd;
        g.fillRect(i * bw, y, bw, len);
        // vetas
        g.strokeStyle = "rgba(90,60,35,0.10)";
        g.lineWidth = 1;
        for (let k = 0; k < 9; k++) {
          const x = i * bw + 6 + r() * (bw - 12);
          g.beginPath();
          g.moveTo(x, y);
          for (let yy = y; yy < y + len; yy += 24) g.lineTo(x + Math.sin(yy * 0.02 + k) * 2.2, yy);
          g.stroke();
        }
        g.fillStyle = "rgba(60,40,25,0.35)";
        g.fillRect(i * bw, y + len - 1, bw, 1.5);
        y += len;
      }
      g.fillStyle = "rgba(60,40,25,0.28)";
      g.fillRect(i * bw, 0, 1.5, S);
    }
    grain(g, S, S, 10, 3);
    return finish(c);
  });

/** Porcelanato símil piedra en placas grandes (baños, balcón). */
export const stoneTile = (tone: "light" | "warm" = "light") =>
  memo(`tile-${tone}`, () => {
    const S = 512;
    const [c, g] = canvas(S, S);
    const base = tone === "light" ? [222, 217, 208] : [196, 186, 170];
    g.fillStyle = `rgb(${base.join(",")})`;
    g.fillRect(0, 0, S, S);
    const r = rng(tone === "light" ? 5 : 6);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(${120 + r() * 60},${110 + r() * 50},${100 + r() * 40},${r() * 0.06})`;
      const s = 2 + r() * 18;
      g.fillRect(r() * S, r() * S, s, s * (0.3 + r()));
    }
    g.strokeStyle = "rgba(90,80,70,0.35)";
    g.lineWidth = 2;
    g.strokeRect(1, 1, S / 2 - 2, S - 2);
    g.strokeRect(S / 2 + 1, 1, S / 2 - 2, S - 2);
    grain(g, S, S, 8, 9);
    return finish(c);
  });

/** Mármol blanco con vetas suaves (mesadas, isla). */
export const marble = () =>
  memo("marble", () => {
    const S = 1024;
    const [c, g] = canvas(S, S);
    g.fillStyle = "#efece7";
    g.fillRect(0, 0, S, S);
    const r = rng(21);
    for (let v = 0; v < 14; v++) {
      let x = r() * S;
      let y = r() * S;
      const a = r() * Math.PI;
      g.strokeStyle = `rgba(${110 + r() * 40},${105 + r() * 30},${100 + r() * 30},${0.12 + r() * 0.22})`;
      g.lineWidth = 0.6 + r() * 2.4;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 60; k++) {
        x += Math.cos(a + Math.sin(k * 0.3) * 0.7) * 18;
        y += Math.sin(a + Math.sin(k * 0.3) * 0.7) * 18;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.filter = "blur(1px)";
    g.drawImage(c, 0, 0);
    g.filter = "none";
    grain(g, S, S, 5, 2);
    return finish(c);
  });

/** Nogal (mesa de comedor, frentes). */
export const walnut = () =>
  memo("walnut", () => {
    const S = 512;
    const [c, g] = canvas(S, S);
    g.fillStyle = "#6b4a33";
    g.fillRect(0, 0, S, S);
    const r = rng(31);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(${40 + r() * 30},${25 + r() * 20},${15 + r() * 10},${0.15 + r() * 0.25})`;
      g.lineWidth = 0.5 + r() * 2;
      const y = r() * S;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= S; x += 16) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6);
      g.stroke();
    }
    grain(g, S, S, 10, 4);
    return finish(c);
  });

/** Tela tipo bouclé (tejido con relieve leve). */
export const fabric = (hex: string, seed = 1) =>
  memo(`fabric-${hex}-${seed}`, () => {
    const S = 256;
    const [c, g] = canvas(S, S);
    g.fillStyle = hex;
    g.fillRect(0, 0, S, S);
    const r = rng(seed);
    for (let i = 0; i < 2600; i++) {
      const l = r() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${l},${l},${l},${0.03 + r() * 0.05})`;
      g.beginPath();
      g.arc(r() * S, r() * S, 0.8 + r() * 1.6, 0, Math.PI * 2);
      g.fill();
    }
    return finish(c, { repeat: [3, 3] });
  });

/** Alfombra con borde tejido. */
export const rugTexture = (variant: "warm" | "light") =>
  memo(`rug-${variant}`, () => {
    const S = 512;
    const [c, g] = canvas(S, S);
    g.fillStyle = variant === "warm" ? "#cbbca6" : "#e2dbd0";
    g.fillRect(0, 0, S, S);
    g.strokeStyle = variant === "warm" ? "rgba(120,96,70,0.5)" : "rgba(150,135,115,0.4)";
    g.lineWidth = 6;
    g.strokeRect(22, 22, S - 44, S - 44);
    grain(g, S, S, 18, variant === "warm" ? 12 : 13);
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });

/** Cuadros abstractos de campos de color (sin referencias a obras reales). */
export const artwork = (variant: string) =>
  memo(`art-${variant}`, () => {
    const [c, g] = canvas(512, 640);
    const r = rng(variant.length * 97 + 7);
    g.fillStyle = "#efe9df";
    g.fillRect(0, 0, 512, 640);
    const palettes: Record<string, string[]> = {
      bed: ["#d9cbb6", "#b9824f", "#2f2a26", "#e8ded0"],
      living: ["#c4532d", "#e3a35c", "#2a2622", "#f0e6d6"],
      hall: ["#7d8a7a", "#d8cdb9", "#2e2b28", "#c7a27a"],
    };
    const pal = palettes[variant] ?? palettes.living!;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = pal[i % pal.length]!;
      g.globalAlpha = 0.85;
      const x = 40 + r() * 260;
      const y = 40 + r() * 360;
      g.fillRect(x, y, 140 + r() * 200, 120 + r() * 220);
    }
    g.globalAlpha = 1;
    g.lineWidth = 8;
    g.strokeStyle = pal[2]!;
    g.beginPath();
    g.arc(260, 320, 120 + r() * 60, r() * 3, r() * 3 + 3.6);
    g.stroke();
    grain(g, 512, 640, 14, 8);
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });

/** Panel pétreo de fachada (travertino claro). */
export const facadeStone = () =>
  memo("facade-stone", () => {
    const S = 512;
    const [c, g] = canvas(S, S);
    g.fillStyle = "#d8cfc0";
    g.fillRect(0, 0, S, S);
    const r = rng(41);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(150,135,115,${r() * 0.12})`;
      g.fillRect(r() * S, r() * S, 4 + r() * 60, 1 + r() * 2);
    }
    g.strokeStyle = "rgba(110,100,88,0.45)";
    g.lineWidth = 2;
    for (let y = 0; y <= S; y += S / 4) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(S, y);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(S / 2, 0);
    g.lineTo(S / 2, S);
    g.stroke();
    grain(g, S, S, 10, 15);
    return finish(c);
  });

/**
 * Interior iluminado visto desde afuera (emisiva de los paños encendidos).
 * Degradé de cielorraso a piso con siluetas difusas de mobiliario.
 */
export const litInterior = (seed: number) =>
  memo(`lit-${seed}`, () => {
    const [c, g] = canvas(128, 128);
    const r = rng(seed);
    const warm = r();
    const grd = g.createLinearGradient(0, 0, 0, 128);
    grd.addColorStop(0, `rgb(255,${214 + warm * 20},${160 + warm * 30})`);
    grd.addColorStop(0.35, `rgb(${200 + warm * 30},${150 + warm * 20},${100 + warm * 20})`);
    grd.addColorStop(1, "rgb(70,48,30)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    // siluetas de muebles y cortinas
    g.fillStyle = "rgba(30,20,12,0.55)";
    for (let i = 0; i < 3; i++) g.fillRect(r() * 100, 80 + r() * 20, 20 + r() * 40, 48);
    g.fillStyle = "rgba(255,240,220,0.35)";
    g.fillRect(r() > 0.5 ? 0 : 100, 0, 28, 128);
    const t = finish(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });

/** Ventanas de edificios de contexto (genéricos), para la vista nocturna. */
export const contextWindows = () =>
  memo("ctx-windows", () => {
    const [c, g] = canvas(256, 256);
    g.fillStyle = "#000";
    g.fillRect(0, 0, 256, 256);
    const r = rng(77);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        if (r() > 0.34) continue;
        const l = 140 + r() * 115;
        g.fillStyle = `rgb(${l},${l * 0.78},${l * 0.52})`;
        g.fillRect(x * 16 + 3, y * 16 + 4, 10, 8);
      }
    return finish(c, { srgb: true });
  });

/** Adoquín / solado de la plaza de acceso. */
export const pavers = () =>
  memo("pavers", () => {
    const S = 512;
    const [c, g] = canvas(S, S);
    g.fillStyle = "#b9b1a4";
    g.fillRect(0, 0, S, S);
    const r = rng(51);
    const n = 8;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n / 2; x++) {
        const v = 170 + r() * 30;
        g.fillStyle = `rgb(${v},${v * 0.96},${v * 0.9})`;
        g.fillRect(x * (S / (n / 2)) + 2 + (y % 2 ? S / n : 0), y * (S / n) + 2, S / (n / 2) - 4, S / n - 4);
      }
    grain(g, S, S, 12, 52);
    return finish(c);
  });

/** Césped con variación. */
export const lawn = () =>
  memo("lawn", () => {
    const S = 256;
    const [c, g] = canvas(S, S);
    g.fillStyle = "#5d6b45";
    g.fillRect(0, 0, S, S);
    const r = rng(61);
    for (let i = 0; i < 3000; i++) {
      g.fillStyle = `rgba(${60 + r() * 50},${80 + r() * 50},${40 + r() * 30},0.5)`;
      g.fillRect(r() * S, r() * S, 1.5, 3);
    }
    return finish(c);
  });

/** Asfalto con marcas viales. */
export const asphalt = () =>
  memo("asphalt", () => {
    const [c, g] = canvas(256, 512);
    g.fillStyle = "#3a3936";
    g.fillRect(0, 0, 256, 512);
    grain(g, 256, 512, 22, 71);
    g.fillStyle = "rgba(225,220,205,0.75)";
    for (let y = 0; y < 512; y += 64) g.fillRect(126, y, 4, 34);
    return finish(c);
  });

export function disposeTextureCache() {
  for (const t of cache.values()) t.dispose();
  cache.clear();
}
