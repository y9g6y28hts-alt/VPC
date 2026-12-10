import type React from "react";
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useTrazado} from '../lib/trazado';
import {C, MONO, SANS} from '../lib/marca';
import {CINE, ENTRY, MICRO, MOVE, lerp, overshoot, seg} from '../lib/curvas';

/*
 * S07 — STRATEGY. Retícula suiza.
 * Empalma por raccord con el último fotograma de S06: la misma retícula de
 * 80 × 45 puntos de tinta (paso 24 px) y el punto naranja de la cumbre en
 * (1020, 468). Los puntos se retiran, se trazan las guías de 12 columnas
 * (suben desde abajo), aparecen las cruces de replanteo, STRATEGY emerge de
 * su línea base y el punto avanza por la retícula, paso a paso, hasta
 * convertirse en el punto final de la palabra. Salida: todo sube y la tinta
 * se abre desde la línea central (raccord con la cinta de canto de S08).
 */

const P = 24;
const NX = 80;
const NY = 45;
const R_EQ = 0.13 * P;
const R_SUM = 0.44 * P;
const DOT0 = {x: 12 + 24 * 42, y: 12 + 24 * 19};
const M = 96;              // margen lateral (4 celdas)
const COL = 144;           // 12 columnas de 6 celdas
const ROWY = [108, 252, 396, 540, 684, 828, 972];
const FS = 246;            // cuerpo de STRATEGY
const BASE = 684;          // línea base sobre una guía
const WORD = 'ESTRATEGIA';

export const S07Estrategia = () => {
  const f = useCurrentFrame();
  const tz = useTrazado(WORD, 620, FS, SANS, -0.05 * FS);
  const tzp = useTrazado(WORD + '.', 620, FS, SANS, -0.05 * FS);
  const period = tz && tzp
    ? {x: M - 6 + tzp.x[WORD.length] + FS * 0.115, y: BASE - FS * 0.064, r: FS * 0.064}
    : null;

  // ---- fondo: puntos que se retiran
  const dotFade = 1 - MOVE(seg(f, 4, 18));
  const dots: React.ReactElement[] = [];
  if (dotFade > 0.001) {
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        if (i === 42 && j === 19) continue;
        // se retiran en diagonal desde el punto naranja
        const d = Math.hypot(i - 42, j - 19) / 60;
        const k = 1 - MOVE(seg(f, 3 + d * 12, 11 + d * 12));
        if (k <= 0.001) continue;
        dots.push(<circle key={`${i}-${j}`} cx={12 + 24 * i} cy={12 + 24 * j} r={R_EQ * k} fill={C.ink} />);
      }
    }
  }

  // ---- guías: verticales suben desde abajo, horizontales de izquierda a derecha
  const exitG = CINE(seg(f, 42, 54));
  const vguides = Array.from({length: 13}, (_, k) => {
    const g = ENTRY(seg(f, 6 + k * 1.2, 26 + k * 1.2));
    const y1 = 1080 - 1080 * g;
    const y0 = lerp(1080, 0, exitG);           // al salir, el pie sube
    const x = M + COL * k;
    return <line key={`v${k}`} x1={x} x2={x} y1={Math.min(y0, 1080)} y2={y1} stroke={C.stone} strokeWidth={1} />;
  });
  const hguides = ROWY.map((y, k) => {
    const g = ENTRY(seg(f, 10 + k * 1.5, 30 + k * 1.5));
    const centre = y === 540;
    if (centre) {
      // la línea central sobrevive, gana peso y llega a los bordes del cuadro
      const ext = MOVE(seg(f, 48, 60));
      const x0 = lerp(M, 0, ext);
      const x1 = lerp(M + (1920 - 2 * M) * g, 1920, ext);
      return <line key={`h${k}`} x1={x0} x2={x1} y1={y} y2={y} stroke={f > 54 ? C.paper : C.stone} strokeWidth={lerp(1, 2, ext)} />;
    }
    const x1 = M + (1920 - 2 * M) * g;
    const vanish = 1 - exitG;
    return <line key={`h${k}`} x1={M} x2={x1} y1={y} y2={y} stroke={C.stone} strokeWidth={1} opacity={vanish} />;
  });
  // cruces de replanteo en las intersecciones
  const crosses: React.ReactElement[] = [];
  for (let k = 0; k <= 12; k += 2) {
    for (const [m, y] of ROWY.entries()) {
      const a = MICRO(seg(f, 18 + k + m, 28 + k + m)) * (1 - MOVE(seg(f, 42, 50)));
      if (a <= 0.001) continue;
      const x = M + COL * k;
      const s = 7 * a;
      crosses.push(
        <g key={`c${k}-${m}`} stroke={C.ink} strokeWidth={1.5}>
          <line x1={x - s} x2={x + s} y1={y} y2={y} />
          <line x1={x} x2={x} y1={y - s} y2={y + s} />
        </g>,
      );
    }
  }

  // ---- la palabra: cada letra emerge de su línea base, eje de ancho 75 -> 100
  const letters = WORD.split('').map((ch, i) => {
    const t = ENTRY(seg(f, 14 + i * 2, 40 + i * 2));
    const out = CINE(seg(f, 40 + i * 0.7, 52 + i * 0.7));
    const y = (1 - t) * 0.95 - out * 2.6;
    return (
      <span key={i} style={{position: 'absolute', left: tz ? tz.x[i] : 0, bottom: 0, display: 'inline-block',
        transform: `translateY(${y * FS}px)`,
        fontVariationSettings: `"wdth" ${lerp(75, 100, t)}`}}>
        {ch}
      </span>
    );
  });
  const wordStyle: React.CSSProperties = {
    position: 'absolute', left: M - 6, top: 0, height: BASE + FS * 0.14, display: 'flex', alignItems: 'flex-end',
    fontFamily: SANS, fontWeight: 620, fontSize: FS, letterSpacing: '-0.05em', lineHeight: 1, color: C.ink,
    whiteSpace: 'nowrap',
  };

  // ---- el punto: avanza por la retícula hasta ser el punto final
  let dot = {x: DOT0.x, y: DOT0.y, r: R_SUM};
  if (period) {
    const tx = Math.round((period.x - 12) / 24) * 24 + 12;
    const steps = [
      {x: DOT0.x, y: DOT0.y},
      {x: DOT0.x + Math.round((tx - DOT0.x) / 2 / 24) * 24, y: DOT0.y},
      {x: tx, y: DOT0.y},
      {x: tx, y: Math.round((period.y - 12) / 24) * 24 + 12},
      {x: period.x, y: period.y},
    ];
    const t0 = 24, dur = 6;
    let cur = steps[0];
    for (let s = 1; s < steps.length; s++) {
      const k = overshoot(seg(f, t0 + (s - 1) * dur, t0 + s * dur), 1.4);
      if (k <= 0) break;
      cur = {x: lerp(cur.x, steps[s].x, Math.min(k, 1.08)), y: lerp(cur.y, steps[s].y, Math.min(k, 1.08))};
      if (k < 1) break;
      cur = steps[s];
    }
    const grow = MOVE(seg(f, 26, 50));
    const up = CINE(seg(f, 45, 55));
    dot = {x: cur.x, y: cur.y - up * 900, r: lerp(R_SUM, period.r, grow)};
  }

  // ---- microtipografía de margen
  const mt = (d: number) => MICRO(seg(f, 18 + d, 30 + d)) * (1 - MOVE(seg(f, 42, 50)));
  const mono: React.CSSProperties = {position: 'absolute', fontFamily: MONO, fontWeight: 500, fontSize: 18,
    letterSpacing: '0.08em', textTransform: 'uppercase', color: C.graphite, whiteSpace: 'nowrap', overflow: 'hidden'};

  // ---- salida: la tinta se abre desde la línea central
  const flood = CINE(seg(f, 53, 65));

  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {dots}
        {vguides}
        {hguides}
        {crosses}
      </svg>
      <div style={{...wordStyle, clipPath: `inset(-900px 0 ${FS * 0.14 - 5}px 0)`}}>
        <div style={{position: 'relative', width: 1900, height: FS, letterSpacing: 0}}>{letters}</div>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <circle cx={dot.x} cy={dot.y} r={dot.r} fill={C.signal} />
      </svg>
      <div style={{...mono, left: M, top: 60, clipPath: `inset(0 ${100 - mt(0) * 100}% 0 0)`}}>05 — Estrategia</div>
      <div style={{...mono, right: M, top: 60, clipPath: `inset(0 0 0 ${100 - mt(3) * 100}%)`}}>25°30′S 54°36′W</div>
      <div style={{...mono, left: M, top: 1000, clipPath: `inset(0 ${100 - mt(6) * 100}% 0 0)`}}>Sistema · 12 columnas · base 24</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 539 * flood, background: C.ink}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 539 * flood, background: C.ink}} />
    </AbsoluteFill>
  );
};
