import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GLLayer} from '../../../lib/GLLayer';
import {useCanvasAsset} from '../../../lib/assets';
import {clamp, ease, keys, prog} from '../../../lib/ease';
import {SANS} from '../../../lib/fonts';
import {M} from '../timeline';

/**
 * S10 · A DIFFERENT PERSPECTIVE — a glass sphere rolls across printed type.
 * Through it the words turn upside down, magnify and split at the rim
 * (refraction + dispersion), with a real cast shadow and a caustic focus.
 * Then the sphere comes toward camera and becomes a portal into S11.
 */
const FRAG = /* glsl */ `
uniform sampler2D uText;
uniform vec2 uC;      // lens centre, px (GL coords)
uniform float uR;     // lens radius, px
uniform float uPortal;
uniform float uIn;
vec3 page(vec2 fc){
  vec2 uv = fc/uRes;
  float ink = texture(uText, uv).r;
  float fib = fbm3(fc*.012)*.012 + (hash12(floor(fc*.5))-.5)*.012;
  vec3 paper = PAPER + fib - .02*smoothstep(.3, 1.2, length((uv-.5)*vec2(1.,1.4)));
  return mix(paper, INK, ink*uIn);
}
void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 q = (fc - uC)/uR;
  float r = length(q);
  // shadow + caustic on the paper (light from the upper left)
  vec2 sq = (fc - (uC + vec2(.34, -.42)*uR))/(uR*vec2(1.08, .96));
  float sh = smoothstep(1.15, .55, length(sq));
  float caustic = exp(-dot(sq - vec2(.18,-.1), sq - vec2(.18,-.1))*16.);
  vec3 col = page(fc)*(1. - .38*sh) + vec3(1.,.99,.96)*caustic*.42;
  if (r < 1.) {
    float z = sqrt(1. - r*r);
    vec3 n = vec3(q, z);
    // a solid glass ball inverts and magnifies what is behind it
    float k = mix(-.62, -1.9, pow(r, 3.));
    vec2 base = uC + q*uR*k;
    vec3 ref;
    ref.r = page(base + q*uR*.018).r;
    ref.g = page(base).g;
    ref.b = page(base - q*uR*.022).b;
    ref *= .92;
    float fres = .04 + .96*pow(1. - z, 4.);
    vec3 L = normalize(vec3(-.55, .62, .56));
    float spec = pow(max(dot(reflect(-L, n), vec3(0,0,1)), 0.), 90.)*1.6;
    float soft = pow(max(dot(reflect(-L, n), vec3(0,0,1)), 0.), 8.)*.10;
    float rimDark = smoothstep(.82, 1., r)*.35;
    vec3 g = ref*(1. - rimDark) + vec3(.92,.94,.97)*fres*.55 + spec + soft;
    float aa = smoothstep(1., .985, r);
    // portal: the ball's interior becomes a window onto the next world
    float hole = uPortal*smoothstep(.97, .90, r);
    g = mix(g, vec3(0.), hole);
    col = mix(col, g, aa);
    float alpha = 1. - hole*aa;
    outColor = vec4(col*alpha, alpha);
    return;
  }
  outColor = vec4(col, 1.);
}`;

const drawType = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f00';
  ctx.textBaseline = 'alphabetic';
  const line = (txt: string, y: number, maxW: number, stretch: CanvasFontStretch, weight = 700) => {
    ctx.fontStretch = stretch;
    let size = 400;
    ctx.font = `${weight} ${size}px ${SANS}`;
    size = (size * maxW) / ctx.measureText(txt).width;
    ctx.font = `${weight} ${size}px ${SANS}`;
    ctx.fillText(txt, 64, y);
  };
  line('A', 700, 120, 'normal');
  line('DIFFERENT', 930, 952, 'normal');
  line('PERSPECTIVE.', 1150, 952, 'condensed');
  ctx.font = `500 22px ${SANS}`;
};

export const LENS_PATH = (f: number) => {
  const x = keys(f, [[M.lens, 1500], [M.lensPass + 22, 600], [M.lensFill, 540]], ease.p3Out);
  const y = keys(f, [[M.lens, 520], [M.lensPass + 22, 930], [M.lensFill, 960]], ease.p3Out);
  const r = keys(f, [[M.lens, 230], [M.lensFill, 250], [M.lensFill + 14, 1500]], ease.expoIn);
  return {x, y, r};
};

export const Lens: React.FC = () => {
  const f = useCurrentFrame() + M.stripes;
  const text = useCanvasAsset('cu-perspective', 1080, 1920, drawType);
  const L = LENS_PATH(f);
  const portal = prog(f, M.lensFill + 2, 6, ease.p2Out);
  return (
    <AbsoluteFill>
      <GLLayer
        frag={FRAG}
        transparent
        textures={{uText: text}}
        uniforms={() => ({
          uC: [L.x, 1920 - L.y],
          uR: L.r,
          uPortal: portal,
          uIn: 1,
        })}
      />
    </AbsoluteFill>
  );
};
