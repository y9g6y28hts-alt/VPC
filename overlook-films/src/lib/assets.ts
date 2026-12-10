import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {fontsReady} from './fonts';

const cache = new Map<string, HTMLCanvasElement>();

/**
 * Procedural bitmap assets (text masks, sampled shapes) drawn into a canvas
 * once the brand fonts are loaded. The render waits until the asset exists.
 */
export const useCanvasAsset = (
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): HTMLCanvasElement | null => {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(() => cache.get(key) ?? null);
  const [handle] = useState(() => (cache.has(key) ? null : delayRender(`asset ${key}`)));
  useEffect(() => {
    if (canvas) return;
    fontsReady().then(() => {
      let c = cache.get(key);
      if (!c) {
        c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', {willReadFrequently: true})!;
        draw(ctx, w, h);
        cache.set(key, c);
      }
      setCanvas(c);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (canvas && handle !== null) continueRender(handle);
  }, [canvas, handle]);
  return canvas;
};

/** Run an async/sync computation that depends on fonts (e.g. sampling glyph points). */
export const useFontData = <T,>(key: string, compute: () => T): T | null => {
  const [data, setData] = useState<T | null>(() => (dataCache.has(key) ? (dataCache.get(key) as T) : null));
  const [handle] = useState(() => (dataCache.has(key) ? null : delayRender(`data ${key}`)));
  useEffect(() => {
    if (data) return;
    fontsReady().then(() => {
      if (!dataCache.has(key)) dataCache.set(key, compute());
      setData(dataCache.get(key) as T);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (data && handle !== null) continueRender(handle);
  }, [data, handle]);
  return data;
};
const dataCache = new Map<string, unknown>();

/** Sample filled pixels of a drawing as normalized points (x,y in [-0.5,0.5] of width). */
export const samplePoints = (
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w: number,
  h: number,
  step: number,
  seed = 1,
): Float32Array => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', {willReadFrequently: true})!;
  draw(ctx, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const pts: number[] = [];
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const jx = x + (rnd() - 0.5) * step;
      const jy = y + (rnd() - 0.5) * step;
      const ix = Math.min(w - 1, Math.max(0, Math.round(jx)));
      const iy = Math.min(h - 1, Math.max(0, Math.round(jy)));
      if (data[(iy * w + ix) * 4 + 3] > 128) pts.push(jx / w - 0.5, -(jy - h / 2) / w);
    }
  }
  return new Float32Array(pts);
};
