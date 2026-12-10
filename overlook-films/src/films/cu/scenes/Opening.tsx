import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GLLayer} from '../../../lib/GLLayer';
import {useCanvasAsset} from '../../../lib/assets';
import {ease, keys, prog, clamp} from '../../../lib/ease';
import {SANS, SERIF} from '../../../lib/fonts';
import {M} from '../timeline';

/**
 * S01–S04 · POINT → HORIZON → APERTURE → SILK → "BEYOND THE ORDINARY." → HALFTONE
 * One continuous shader so the first five seconds never cut: the horizon line
 * opens like an aperture onto a sea of liquid silver; the words press up from
 * beneath the surface (height-field typography), a light sweep crosses them,
 * and the image is re-screened as halftone dots that swell into white paper.
 */
const FRAG = /* glsl */ `
uniform sampler2D uText;
uniform vec3 uWords;
uniform float uZoom, uClock, uLine, uAperture, uHalftone, uFill, uSweep, uDrift;

float silk(vec2 p, float t){
  vec2 q = p;
  q += .42*vec2(sin(q.y*1.25 + t*.70), sin(q.x*1.05 - t*.52));
  q += .16*vec2(sin(q.y*2.70 - t*.90 + 1.3), sin(q.x*2.30 + t*.61));
  float h = sin(q.x*1.55 + q.y*.62 + t*.80)*.55
          + sin(q.x*.72 - q.y*1.85 - t*.58)*.36
          + sin(q.x*3.05 + q.y*2.15 + t*1.1)*.10;
  // creases: sharp ridges where the fabric folds over itself
  h -= abs(sin(q.x*.95 + q.y*1.35 + t*.42))*.30;
  h -= abs(sin(q.x*2.1 - q.y*.8 - t*.66 + 2.))*.12;
  return h;
}

float textH(vec2 uv){
  vec3 tx = texture(uText, uv).rgb;
  vec3 s = smoothstep(.04, .96, tx);
  return dot(s, uWords);
}

float H(vec2 fc){
  float px2w = uZoom / uRes.y;
  vec2 p = (fc - .5*uRes)*px2w + vec2(uDrift*.4, uDrift);
  vec2 uv = fc / uRes;
  return silk(p, uClock)*.40 + textH(uv)*16.*px2w;
}

vec3 studio(vec3 r){
  // monochrome studio: large top softbox, a vertical strip, a cool rim, and the moving sweep
  float top = smoothstep(.42, .72, r.y) * 1.25;
  float strip = exp(-pow((r.x + .42)*9., 2.)) * smoothstep(-.6, .3, r.y) * 1.1;
  float strip2 = exp(-pow((r.x - .18)*14., 2.)) * smoothstep(.1, .6, r.y) * .35;
  float rim = exp(-pow((r.x - .66)*10., 2.)) * .55;
  float sweep = exp(-pow((r.x*.8 + r.y*.6 - uSweep)*9., 2.)) * 1.6;
  float base = .006 + .018*smoothstep(-1., 1., r.y);
  return vec3(base) + vec3(1.,1.,1.02)*(top + strip + strip2 + sweep) + vec3(.92,.96,1.)*rim;
}

vec3 shade(vec2 fc){
  float px2w = uZoom / uRes.y;
  float e = 1.25;
  float h0 = H(fc), hx = H(fc + vec2(e, 0.)), hy = H(fc + vec2(0., e));
  vec3 n = normalize(vec3(-(hx - h0)/(e*px2w), -(hy - h0)/(e*px2w), 1.));
  vec3 r = reflect(vec3(0., 0., -1.), n);
  vec3 env = studio(r);
  float fres = .04 + .96*pow(1. - max(n.z, 0.), 5.);
  vec3 col = env*(.55 + .45*fres) + vec3(.012);
  // letters read as satin plates: a little diffuse lift on the raised faces
  float te = textH(fc/uRes);
  col += vec3(.17)*te*max(dot(n, normalize(vec3(-.3,.5,.8))), 0.);
  col = aces(col*1.15);
  return toSRGB(col);
}

void main(){
  vec2 fc = gl_FragCoord.xy;
  float cy = .5*uRes.y;
  float dy = abs(fc.y - cy);
  float open = uAperture*(cy + 4.);
  float inside = smoothstep(open + 1.2, open - 1.2, dy);

  vec3 col = vec3(.0);
  if (inside > 0.) {
    vec3 c = shade(fc);
    if (uHalftone > 0.) {
      float s = 15.;
      vec2 hp = rot(.785398)*fc;
      vec2 cell = (floor(hp/s) + .5)*s;
      vec2 cc = rot(-.785398)*cell;
      vec3 cs = shade(cc);
      float L = dot(cs, vec3(.299,.587,.114));
      float front = sat((uFill*1.35 - fc.y/uRes.y*.9 - .05)*3.2);
      float r = s*(.62*sqrt(L) + front*.55);
      float dotm = smoothstep(r + .9, r - .9, length(hp - cell));
      vec3 dotc = mix(vec3(L*1.1 + .1), PAPER, front);
      vec3 ht = mix(INK, dotc, dotm);
      ht = mix(ht, PAPER, smoothstep(.75, 1., front));
      c = mix(c, ht, uHalftone);
    }
    col = c*inside;
  }
  // the horizon: a hot 1.5px core with a restrained optical halo
  float halfLen = uLine*uRes.x*.5;
  float along = smoothstep(halfLen + 2., halfLen - 30., abs(fc.x - .5*uRes.x));
  float edge = abs(dy - open);
  float core = smoothstep(1.6, .4, edge);
  float halo = exp(-edge*edge/90.)*.22 + exp(-edge/22.)*.08;
  float lineI = (core + halo)*along*(1. - uHalftone);
  col += vec3(1., .99, .97)*lineI;
  outColor = vec4(col, 1.);
}`;

const drawWords = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  const word = (txt: string, font: string, x: number, y: number, maxW: number, ch: 'r' | 'g' | 'b') => {
    let size = 400;
    ctx.font = font.replace('$', `${size}px`);
    const m = ctx.measureText(txt).width;
    size = Math.min(size, (size * maxW) / m);
    ctx.font = font.replace('$', `${size}px`);
    ctx.filter = 'blur(4px)';
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = ch === 'r' ? '#ff0000' : ch === 'g' ? '#00ff00' : '#0000ff';
    ctx.fillText(txt, x, y);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-over';
    return size;
  };
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  // editorial stagger: BEYOND / the / ORDINARY.
  ctx.fontStretch = 'condensed';
  word('BEYOND', `700 $ ${SANS}`, 92, 860, 720, 'r');
  ctx.fontStretch = 'normal';
  word('the', `italic 400 $ ${SERIF}`, 470, 1010, 300, 'g');
  ctx.fontStretch = 'condensed';
  word('ORDINARY.', `700 $ ${SANS}`, 92, 1210, 900, 'b');
  ctx.fontStretch = 'normal';
};

export const Opening: React.FC = () => {
  const f = useCurrentFrame();
  const text = useCanvasAsset('cu-beyond', 1080, 1920, drawWords);

  const line = prog(f, M.line, 17, ease.expoOut);
  // frame 0 is never empty: the point is already there
  const aperture = prog(f, M.aperture, 22, ease.expoOut);
  const zoom = keys(f, [[M.aperture, 16], [M.aperture + 26, 4.2], [M.beyond + 10, 2.6], [M.halftone + 30, 2.3]], ease.p3Out);
  // the surface clock runs fast while we dive in and calms down for the words
  const clock = keys(f, [[0, 0], [M.aperture, 0.2], [M.aperture + 30, 3.4], [M.halftone + 30, 5.2]], ease.p2Out);
  const drift = keys(f, [[M.aperture, 0], [M.halftone + 30, 2.2]], ease.linear);
  const words = [
    prog(f, M.beyond, 16, ease.expoOut),
    prog(f, M.the, 14, ease.expoOut),
    prog(f, M.ordinary, 16, ease.expoOut),
  ];
  const sweep = keys(f, [[M.sweep, -1.6], [M.sweep + 20, 1.9]], ease.p3InOut);
  const halftone = prog(f, M.halftone, 9, ease.p2Out);
  const fill = prog(f, M.fill, 18, ease.p3In);

  // the signal point: pops, then lifts off the horizon into the logo position
  const dotIn = 0.55 + 0.45 * prog(f, M.dot, 6, ease.backOut);
  const lift = prog(f, M.dot + 4, 18, ease.expoOut);
  const escape = prog(f, M.aperture, 22, ease.expoOut);
  const dotY = 960 - 26 * lift - 990 * escape;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <GLLayer
        frag={FRAG}
        textures={{uText: text}}
        uniforms={() => ({
          uZoom: zoom,
          uClock: clock,
          uLine: line,
          uAperture: aperture,
          uHalftone: halftone,
          uFill: fill,
          uSweep: sweep,
          uDrift: drift,
          uWords: [words[0], words[1], words[2]],
        })}
      />
      <div
        style={{
          position: 'absolute',
          left: 540 - 11,
          top: dotY - 11,
          width: 22,
          height: 22,
          borderRadius: 11,
          background: '#FF4D1C',
          transform: `scale(${dotIn})`,
          opacity: clamp(1 - escape * 1.4),
          boxShadow: '0 0 18px rgba(255,77,28,.35)',
        }}
      />
    </AbsoluteFill>
  );
};
