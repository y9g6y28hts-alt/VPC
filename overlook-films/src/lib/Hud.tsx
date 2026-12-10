import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MONO} from './fonts';
import {clamp} from './ease';

type Scene = [string, string, number];

/**
 * Technical micro-typography framing the film like a drawing sheet
 * (brand language: survey crosses, coordinates, indices). Difference blend
 * keeps it legible on ink and on paper without changing colour per scene.
 */
export const Hud: React.FC<{
  film: string;
  scenes: Scene[];
  start: number;
  end: number;
  safe?: boolean;
  coords?: string;
}> = ({film, scenes, start, end, safe = false, coords = '25°30′S  54°36′W'}) => {
  const f = useCurrentFrame();
  const vis = clamp((f - start) / 8) * clamp((end - f) / 8);
  if (vis <= 0) return null;
  let cur = scenes[0];
  for (const s of scenes) if (f >= s[2]) cur = s;
  const sec = Math.floor(f / 30);
  const fr = f % 30;
  const tc = `00:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  const top = safe ? 250 : 118;
  const bottom = safe ? 1530 : 1774;
  const st: React.CSSProperties = {
    position: 'absolute',
    fontFamily: MONO,
    fontSize: 21,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: '#fff',
    fontWeight: 400,
    lineHeight: 1.45,
    whiteSpace: 'pre',
  };
  const cross = (x: number, y: number) => (
    <div style={{position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18}}>
      <div style={{position: 'absolute', left: 8.25, top: 0, width: 1.5, height: 18, background: '#fff'}} />
      <div style={{position: 'absolute', top: 8.25, left: 0, height: 1.5, width: 18, background: '#fff'}} />
    </div>
  );
  return (
    <AbsoluteFill style={{mixBlendMode: 'difference', opacity: 0.62 * vis, pointerEvents: 'none'}}>
      <div style={{...st, left: 64, top}}>{`OVERLOOK\n${film}`}</div>
      <div style={{...st, right: 64, top, textAlign: 'right'}}>{`${cur[0]} / ${String(scenes.length).padStart(2, '0')}\n${cur[1]}`}</div>
      <div style={{...st, left: 64, top: bottom}}>{coords}</div>
      <div style={{...st, right: 64, top: bottom, textAlign: 'right'}}>{tc}</div>
      {cross(40, top - 30)}
      {cross(1040, top - 30)}
      {cross(40, bottom + 58)}
      {cross(1040, bottom + 58)}
    </AbsoluteFill>
  );
};
