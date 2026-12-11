/**
 * Guion del relato de portada (V1: torre → maqueta → materiales → ambientes).
 * Módulo puro: lo usan el controlador 3D y la capa de textos, con las mismas marcas de progreso.
 */
export const ROOMS = ["living", "dining", "kitchen", "bed1", "bath1"] as const;
export type StoryRoom = (typeof ROOMS)[number];

export const T = {
  hero: [0, 0.08],
  approach: [0.08, 0.24],
  flash: [0.235, 0.29],
  switchAt: 0.262,
  maquette: [0.29, 0.42],
  materials: [0.42, 0.53],
  descent: [0.53, 0.63],
  rooms: [0.63, 0.93],
  end: [0.93, 1],
} as const;

export const roomSpan = (i: number): [number, number] => {
  const [a, b] = T.rooms;
  const w = (b - a) / ROOMS.length;
  return [a + w * i, a + w * (i + 1)];
};

/** Fracción 0..1 de `p` dentro de [a, b]. */
export const seg = (p: number, [a, b]: readonly [number, number]) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/** Opacidad de un panel de texto que entra y sale dentro de su tramo. */
export function panelOpacity(p: number, span: readonly [number, number], edge = 0.18) {
  const t = seg(p, span);
  if (p < span[0] || p > span[1]) return 0;
  return Math.min(1, t / edge, (1 - t) / edge);
}

/** Destello blanco entre la torre y la maqueta (V1 00:07). */
export function flashOpacity(p: number) {
  const [a, b] = T.flash;
  if (p <= a || p >= b) return 0;
  const m = T.switchAt;
  return p < m ? (p - a) / (m - a) : 1 - (p - m) / (b - m);
}

/** Fundido a negro entre ambientes, para no atravesar muros. */
export function roomFade(p: number) {
  const [a, b] = T.rooms;
  if (p < a || p > b) return 0;
  const w = (b - a) / ROOMS.length;
  const local = (p - a) % w;
  const edge = w * 0.09;
  const i = Math.floor((p - a) / w);
  const fadeIn = i > 0 && local < edge ? 1 - local / edge : 0;
  const fadeOut = i < ROOMS.length - 1 && local > w - edge ? (local - (w - edge)) / edge : 0;
  return Math.max(fadeIn, fadeOut);
}
