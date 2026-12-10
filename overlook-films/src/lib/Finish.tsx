import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GLLayer} from './GLLayer';

const GRAIN = /* glsl */ `
uniform float uAmt;
void main(){
  vec2 p = floor(gl_FragCoord.xy);
  float n = hash13(vec3(p, mod(uFrame, 97.)*7.13));
  float n2 = hash13(vec3(floor(p*.5), mod(uFrame, 89.)*3.7));
  float g = mix(n, n2, .45) - .5;
  outColor = vec4(vec3(.5 + g*uAmt), 1.);
}`;

/**
 * Film finish: a fine, per-frame photographic grain (overlay blend) and an
 * optical vignette. Both are subtle: they bind the CGI, DOM typography and
 * UI layers into one photographed image instead of separate digital layers.
 */
export const Finish: React.FC<{grain?: number; vignette?: number}> = ({grain = 0.16, vignette = 0.38}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <GLLayer frag={GRAIN} uniforms={() => ({uAmt: grain})} scale={1} style={{mixBlendMode: 'overlay'}} />
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 85% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`,
        mixBlendMode: 'multiply',
      }}
    />
  </AbsoluteFill>
);

/** Directional blur used as motion blur on fast vertical/horizontal moves. */
export const MotionBlurDefs: React.FC<{id: string; x: number; y: number}> = ({id, x, y}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id={id} x="-20%" y="-50%" width="140%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={`${Math.max(0, x)} ${Math.max(0, y)}`} />
      </filter>
    </defs>
  </svg>
);

/** Wraps children in a directional Gaussian blur (x, y in px) — elegant motion blur. */
export const DirBlur: React.FC<{x?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  x = 0,
  y = 0,
  children,
  style,
}) => {
  const id = React.useId().replace(/:/g, '_');
  if (x < 0.05 && y < 0.05) return <div style={{position: 'absolute', inset: 0, ...style}}>{children}</div>;
  return (
    <div style={{position: 'absolute', inset: 0, filter: `url(#mb${id})`, ...style}}>
      <MotionBlurDefs id={`mb${id}`} x={x} y={y} />
      {children}
    </div>
  );
};
