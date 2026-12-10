import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GLLayer} from '../lib/GLLayer';

/**
 * Procedural "photography" for the concept interfaces. Each plate is a GLSL
 * image rendered once to public/plates (scripts/plates.mjs), so the films use
 * no stock images and every picture is reproducible from code.
 * frame 0 dunes · 1 light on plaster · 2 horizon sea · 3 stone · 4 concrete steps
 */
const FRAG = /* glsl */ `
uniform float uPlate;
vec3 grade(vec3 c){ return toSRGB(aces(c*1.1)); }

vec3 dunes(vec2 uv){
  vec3 sky = mix(vec3(.80,.74,.66), vec3(.95,.92,.87), smoothstep(.45,1.,uv.y));
  float sun = exp(-length((uv - vec2(.72,.66))*vec2(1.,1.3))*9.);
  vec3 col = sky + vec3(1.,.9,.75)*sun*.35;
  for (int i = 0; i < 6; i++){
    float k = float(i)/5.;
    float base = .62 - k*.12;
    float x = uv.x*(1.2 + k*1.4) + k*3.7;
    float ridge = base + .06*(1.-k*.4)*sin(x*2.1 + k) + .035*fbm3(vec2(x*1.6, k*5.)) ;
    if (uv.y < ridge){
      float crest = x*1.7 + sin(x*1.3)*.6 - (ridge - uv.y)*6.;
      float side = smoothstep(-.35, .55, sin(crest));
      vec3 lit = vec3(.90,.80,.68);
      vec3 shade = vec3(.42,.35,.30);
      vec3 sand = mix(shade, lit, .25 + .75*side);
      sand *= .82 + .18*smoothstep(0., .25, ridge - uv.y);
      float haze = (1.-k)*.55;
      sand = mix(sand, sky, haze);
      sand += (hash12(uv*1800.) - .5)*.025;
      col = sand;
    }
  }
  return col;
}

vec3 plaster(vec2 uv){
  float g = fbm(uv*vec2(6.,9.))*.04 + (hash12(uv*1600.)-.5)*.03;
  vec3 wall = vec3(.80,.77,.72) + g;
  // window light raking across the wall, with mullion shadows (soft penumbra)
  vec2 p = uv - vec2(.15, .2);
  p = mat2(1., .0, -.55, 1.)*p;
  vec2 cell = p*vec2(3.2, 2.6);
  vec2 f = fract(cell);
  float inWin = step(.0, p.x)*step(p.x, .78)*step(0., p.y)*step(p.y, .9);
  float mull = smoothstep(.0, .06, f.x)*smoothstep(1., .94, f.x)*smoothstep(.0, .05, f.y)*smoothstep(1., .95, f.y);
  float soft = smoothstep(-.04, .05, p.x)*smoothstep(.82, .72, p.x)*smoothstep(-.04, .06, p.y)*smoothstep(.95, .84, p.y);
  float light = soft*mix(.25, 1., mull);
  vec3 c = wall*(.50 + .52*light);
  c += vec3(1.,.93,.82)*light*.08;
  // floor line
  c *= mix(.85, 1., smoothstep(.0,.12,uv.y));
  return c;
}

vec3 sea(vec2 uv){
  float hz = .56;
  vec3 sky = mix(vec3(.62,.66,.70), vec3(.88,.88,.86), smoothstep(hz, 1., uv.y)*.0 + smoothstep(1., hz, uv.y));
  sky = mix(vec3(.55,.60,.66), vec3(.90,.89,.86), smoothstep(1., hz+.02, uv.y));
  float sun = exp(-length((uv - vec2(.5, hz+.06))*vec2(1.,1.))*30.);
  vec3 col = sky + vec3(1.,.95,.88)*sun*.6;
  if (uv.y < hz){
    float d = (hz - uv.y);
    vec2 w = vec2(uv.x*2./ (d+.04), d*90.);
    float waves = fbm3(vec2(w.x*.6, w.y*.3)) ;
    vec3 water = mix(vec3(.30,.35,.40), vec3(.62,.66,.69), smoothstep(.0, hz, uv.y));
    float path = exp(-pow((uv.x-.5)/(.04 + d*.5), 2.))*smoothstep(-.2,.6,waves)*.9;
    col = water + waves*.05 + vec3(1.,.96,.9)*path*.55;
  }
  col += (hash12(uv*1700.)-.5)*.02;
  return col;
}

vec3 stone(vec2 uv){
  vec2 p = uv*vec2(1.4, 1.1);
  vec2 q = vec2(fbm(p + 1.3), fbm(p + 7.1));
  float v = fbm(p + 2.2*q);
  float vein = smoothstep(.04, .0, abs(v - .12))*.5 + smoothstep(.02, .0, abs(v + .25))*.35;
  vec3 c = mix(vec3(.74,.71,.66), vec3(.88,.86,.82), smoothstep(-.6, .6, v));
  c -= vein*vec3(.35,.33,.30);
  c += fbm(uv*40.)*.015;
  c *= .9 + .1*smoothstep(1.2, .2, length(uv - vec2(.35,.7)));
  return c;
}

vec3 steps(vec2 uv){
  // concrete steps in raking light
  float y = uv.y*9. + uv.x*1.2;
  float k = floor(y);
  float f = fract(y);
  float riser = smoothstep(.0, .02, f)*smoothstep(.42, .38, f);
  vec3 conc = vec3(.62,.61,.59) + fbm(uv*vec2(20.,40.))*.05 + (hash12(uv*1500.)-.5)*.04;
  float light = mix(.55, 1.05, riser) * (.75 + .25*sin(k*.7));
  float shadow = smoothstep(.55, .25, uv.x + uv.y*.3 - .2 + .02*sin(y*3.));
  return conc*light*mix(1., .55, shadow);
}

void main(){
  vec2 uv = gl_FragCoord.xy/uRes;
  vec3 c;
  if (uPlate < .5) c = dunes(uv);
  else if (uPlate < 1.5) c = plaster(uv);
  else if (uPlate < 2.5) c = sea(uv);
  else if (uPlate < 3.5) c = stone(uv);
  else c = steps(uv);
  outColor = vec4(c, 1.);
}`;

export const Plates: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GLLayer frag={FRAG} uniforms={() => ({uPlate: f})} />
    </AbsoluteFill>
  );
};
