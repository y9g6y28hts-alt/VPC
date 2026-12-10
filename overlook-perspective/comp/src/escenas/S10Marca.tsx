import type React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useTrazado} from '../lib/trazado';
import {C, MONO, SANS} from '../lib/marca';
import {CINE, ENTRY, MICRO, MOVE, lerp, seg} from '../lib/curvas';
import medidas from '../medidas.json';

/*
 * S10 — OVERLOOK. Relevo 2D de la marca.
 * Fotograma 0 = último fotograma de S09 (Blender): la hoja de canto (línea) y
 * el punto, ya en la proporción exacta del LogoMark (viewBox 22: línea de
 * x 1→21 en y 15,5, trazo 1,6; círculo (11, 8) r 2,9). Aquí la línea gana su
 * peso real, la marca se reduce y se desplaza a su sitio en el lockup
 * horizontal oficial (marca 22/15 del cuerpo, separación 10/15, palabra en
 * Instrument Sans 640, +0,06 em) y OVERLOOK emerge de su línea base con el eje
 * de ancho abriéndose (75 → 100), como en la apertura de la web.
 */

const FS = 120;                       // cuerpo de la palabra
const MARK = (FS * 22) / 15;          // 176 px
const GAP = (FS * 10) / 15;           // 80 px

export const S10Marca = () => {
  const f = useCurrentFrame();
  const tz = useTrazado('OVERLOOK', 640, FS, SANS, 0.06 * FS);
  const box = tz
    ? (() => {
        const total = MARK + GAP + tz.ancho - 0.06 * FS;      // sin el interletra tras la última K
        const left = (1920 - total) / 2;
        return {mx: left, my: 540 - MARK / 2, ms: MARK / 22, wx: left + MARK + GAP, wy: 540 - FS / 2, wh: FS};
      })()
    : null;

  // estado inicial (medido del render de S09)
  const s0 = medidas.escala;          // px por unidad del viewBox
  const ox0 = medidas.lineaX0 - 1 * s0;
  const oy0 = medidas.lineaY - 15.5 * s0;

  const travel = CINE(seg(f, 22, 50));
  const s = box ? Math.exp(lerp(Math.log(s0), Math.log(box.ms), travel)) : s0;
  const ox = box ? lerp(ox0, box.mx, travel) : ox0;
  const oy = box ? lerp(oy0, box.my, travel) : oy0;
  // la línea gana su peso: del filo de papel (≈2 px) al trazo 1,6 del logo
  const weight = lerp(medidas.grosor / s0, 1.6, MOVE(seg(f, 3, 18)));

  const push = 1 + 0.018 * MOVE(seg(f, 50, 134));     // empuje lento hasta el último fotograma
  const word = 'OVERLOOK'.split('');
  const tag = MICRO(seg(f, 72, 92));

  const lockup: React.CSSProperties = {display: 'flex', alignItems: 'center', gap: GAP};
  const wordStyle: React.CSSProperties = {fontFamily: SANS, fontWeight: 640, fontSize: FS, lineHeight: 1,
    letterSpacing: '0.06em', whiteSpace: 'nowrap', color: C.paper};

  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '960px 540px'}}>
        {/* la marca en movimiento */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${ox} ${oy}) scale(${s})`}>
            <line x1={1} y1={15.5} x2={21} y2={15.5} stroke={C.paper} strokeWidth={weight} />
            <circle cx={11} cy={8} r={2.9} fill={C.signal} />
          </g>
        </svg>
        {/* OVERLOOK emerge de su línea base, eje de ancho 75 -> 100 */}
        {box && (
          <div style={{position: 'absolute', left: box.wx, top: box.wy, height: box.wh, width: 1200,
            overflow: 'hidden', ...wordStyle, letterSpacing: 0}}>
            {word.map((ch, i) => {
              const t = ENTRY(seg(f, 41 + i * 1.8, 68 + i * 1.8));
              return (
                <span key={i} style={{position: 'absolute', left: tz!.x[i], top: 0, display: 'inline-block',
                  transform: `translateY(${(1 - t) * 105}%)`, fontVariationSettings: `"wdth" ${lerp(75, 100, t)}`}}>
                  {ch}
                </span>
              );
            })}
          </div>
        )}
        {box && (
          <div style={{position: 'absolute', left: 0, right: 0, top: box.my + MARK + 64, textAlign: 'center',
            fontFamily: MONO, fontWeight: 500, fontSize: 21, letterSpacing: '0.08em', color: C.steel,
            textTransform: 'uppercase', clipPath: `inset(${(1 - tag) * 100}% 0 0 0)`,
            transform: `translateY(${(1 - tag) * 12}px)`}}>
            Una perspectiva distinta.
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
