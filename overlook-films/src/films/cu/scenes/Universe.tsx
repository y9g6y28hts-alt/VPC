import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {clamp, ease, keys, prog, rng} from '../../../lib/ease';
import {M} from '../timeline';

/**
 * S11–S13 · THE UNIVERSE — a procedural galaxy of 42k particles with optical
 * depth of field (bokeh grows with distance from the focal plane). We fly
 * through it, orbit it, and finally the whole volume flattens into a disc and
 * then into one line: the horizon of the logo. The point at its centre is
 * the signal point, tracked in 3D and drawn in the DOM.
 */
const N = 64000;

const VERT = /* glsl */ `
attribute vec4 aG;
attribute vec4 aR;
uniform float uSpin, uFlat, uLine, uFocus, uSize, uH;
varying float vA;
varying float vCoc;
void main(){
  float r = aG.x;
  float th = aG.y + uSpin/(.35 + r*.28);
  vec3 p = vec3(cos(th)*r, aG.z, sin(th)*r);
  p.y *= 1. - uFlat;
  float side = aR.x*2. - 1.;
  vec3 lp = vec3(sign(side)*pow(abs(side), .85)*5.2, (aR.y - .5)*.01, 0.);
  float lt = clamp(uLine*1.6 - aR.w*.6, 0., 1.);
  lt = lt*lt*(3. - 2.*lt);
  p = mix(p, lp, lt);
  vec4 mv = modelViewMatrix*vec4(p, 1.);
  gl_Position = projectionMatrix*mv;
  float dist = -mv.z;
  float coc = abs(dist - uFocus)*.22*(1. - lt);
  vCoc = coc;
  float size = uSize*(.55 + aR.z*1.3) + coc*.35;
  gl_PointSize = min(size*(uH/1920.)*(260./max(dist, .3)), 90.);
  vA = (.45 + .55*aR.w)*(1. + lt*.6)/(1. + coc*coc*3.)*smoothstep(.15, .9, dist);
}`;

const FRAG = /* glsl */ `
varying float vA;
varying float vCoc;
void main(){
  float d = length(gl_PointCoord - .5)*2.;
  float hard = smoothstep(1., mix(.2, .82, clamp(vCoc, 0., 1.)), d);
  float ring = smoothstep(.7, .95, d)*smoothstep(1., .93, d)*clamp(vCoc, 0., 1.)*.35;
  float a = (hard + ring)*vA;
  gl_FragColor = vec4(vec3(.93, .94, .96)*a, a);
}`;

const camAt = (f: number) => {
  const k = (pts: Array<[number, number]>) => keys(f, pts, ease.p3InOut);
  return {
    x: k([[M.lensFill, 0], [M.universe + 30, 2.2], [M.montage, 4.6], [M.converge, 5.6], [M.flatten + 8, 0], [M.logo, 0]]),
    y: k([[M.lensFill, 9.5], [M.universe + 30, 4.6], [M.montage, 6.2], [M.converge, 6.4], [M.flatten + 8, 0], [M.logo, 0]]),
    z: k([[M.lensFill, 15], [M.universe + 30, 7.0], [M.montage, 8.8], [M.converge, 7.4], [M.flatten + 8, 12], [M.logo, 12.5]]),
    focus: k([[M.lensFill, 17], [M.universe + 30, 8.2], [M.montage, 10.8], [M.flatten + 8, 12], [M.logo, 12.5]]),
  };
};

export const Universe: React.FC = () => {
  const f = useCurrentFrame() + M.lensFill;
  // DOM-tracked signal point (projection of the galaxy centre)
  const c = camAt(f);
  const cam = new THREE.PerspectiveCamera(34, 1080 / 1920, 0.05, 200);
  cam.position.set(c.x, c.y, c.z);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(0, 0, 0).project(cam);
  const px = (v.x * 0.5 + 0.5) * 1080;
  const py = (-v.y * 0.5 + 0.5) * 1920;
  const dist = Math.hypot(c.x, c.y, c.z);
  const dotR = Math.min(26, 120 / dist + 3);
  const dim = 1 - 0.45 * prog(f, M.montage - 2, 4) * (1 - prog(f, M.converge, 6));
  const lineGlow = prog(f, M.flatten + 12, 12);
  const hideDot = prog(f, M.montage - 2, 3) * (1 - prog(f, M.converge + 4, 8));

  return (
    <AbsoluteFill style={{background: '#050506'}}>
      <ThreeLayer
        setup={({width, height}) => {
          const scene = new THREE.Scene();
          scene.background = new THREE.Color('#050506');
          const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 200);
          const r = rng(2026);
          const gauss = () => {
            let u = 0;
            for (let i = 0; i < 4; i++) u += r();
            return (u - 2) / 0.58;
          };
          const g = new Float32Array(N * 4);
          const rr = new Float32Array(N * 4);
          for (let i = 0; i < N; i++) {
            const kind = r();
            const halo = kind < 0.12;
            const bulge = kind > 0.9;
            let rad: number, th: number, h: number;
            if (bulge) {
              rad = Math.abs(gauss()) * 0.9;
              th = r() * Math.PI * 2;
              h = gauss() * 0.35;
            } else if (halo) {
              rad = 0.5 + Math.pow(r(), 0.7) * 11;
              th = r() * Math.PI * 2;
              h = gauss() * 1.6;
            } else {
              rad = 0.25 + Math.pow(r(), 0.75) * 9.5;
              const arm = Math.floor(r() * 3);
              th = (arm * Math.PI * 2) / 3 + rad * 0.62 + gauss() * (0.32 / (rad * 0.3 + 0.6));
              h = gauss() * 0.16 * (1.2 - rad / 11);
            }
            g.set([rad, th, h, 0], i * 4);
            rr.set([r(), r(), r(), r()], i * 4);
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
          geo.setAttribute('aG', new THREE.BufferAttribute(g, 4));
          geo.setAttribute('aR', new THREE.BufferAttribute(rr, 4));
          const mat = new THREE.ShaderMaterial({
            vertexShader: VERT,
            fragmentShader: FRAG,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: {
              uSpin: {value: 0},
              uFlat: {value: 0},
              uLine: {value: 0},
              uFocus: {value: 10},
              uSize: {value: 0.17},
              uH: {value: height},
            },
          });
          const pts = new THREE.Points(geo, mat);
          pts.frustumCulled = false;
          pts.rotation.x = 0.0;
          scene.add(pts);
          return {scene, camera, mat, pts};
        }}
        update={(s, frame) => {
          const fa = frame + M.lensFill;
          const cc = camAt(fa);
          s.camera.position.set(cc.x, cc.y, cc.z);
          s.camera.lookAt(0, 0, 0);
          const u = s.mat.uniforms;
          u.uSpin.value = (fa - M.lensFill) * 0.012 + ease.p3InOut(clamp((fa - M.converge) / 30)) * 0.6;
          u.uFlat.value = prog(fa, M.converge, 16, ease.p3InOut);
          u.uLine.value = prog(fa, M.flatten, 24, ease.p3InOut);
          u.uFocus.value = cc.focus;
          s.pts.rotation.z = -0.35 * (1 - prog(fa, M.converge, 14));
        }}
      />
      {/* the signal point at the centre of the universe */}
      <div
        style={{
          position: 'absolute',
          left: px - dotR,
          top: py - dotR,
          width: dotR * 2,
          height: dotR * 2,
          borderRadius: '50%',
          background: '#FF4D1C',
          boxShadow: `0 0 ${dotR * 1.6}px rgba(255,77,28,.45)`,
          opacity: v.z < 1 ? 1 - hideDot : 0,
        }}
      />
      {/* the line of light crystallises into a hairline */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 960 - 1,
          width: 1080,
          height: 2,
          background: '#fff',
          opacity: lineGlow,
          boxShadow: `0 0 ${18 * lineGlow}px rgba(255,255,255,.55)`,
        }}
      />
      <AbsoluteFill style={{background: '#000', opacity: 1 - dim}} />
    </AbsoluteFill>
  );
};
