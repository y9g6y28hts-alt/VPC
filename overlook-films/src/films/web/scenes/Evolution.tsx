import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {clamp, ease, mix, rng} from '../../../lib/ease';
import {MONO} from '../../../lib/fonts';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {M} from '../timeline';

/**
 * S05 · EVOLUTION — one system of 20 000 particles that never stops changing
 * state: burst → sphere → knot → double helix → contour field → horizon line
 * → the word "more." (its full stop is the signal point) → it falls. Every
 * state has its own lens and scale, so each change is also a change of shot.
 */
const N = 20000;
const FOV = 35;

type V3 = [number, number, number];
const R = rng(77);
const RND = Array.from({length: N}, () => [R(), R(), R(), R()]);

// a globe drawn by particles: 18 parallels and 24 meridians
const sphere = (i: number): V3 => {
  const k = 1.9 * (0.995 + 0.01 * RND[i][0]);
  if (RND[i][3] < 0.5) {
    const lat = ((Math.floor(RND[i][1] * 17) + 1) / 18 - 0.5) * Math.PI;
    const lon = RND[i][2] * Math.PI * 2;
    return [Math.cos(lat) * Math.cos(lon) * k, Math.sin(lat) * k, Math.cos(lat) * Math.sin(lon) * k];
  }
  const lon = (Math.floor(RND[i][1] * 24) / 24) * Math.PI * 2;
  const lat = (RND[i][2] - 0.5) * Math.PI;
  return [Math.cos(lat) * Math.cos(lon) * k, Math.sin(lat) * k, Math.cos(lat) * Math.sin(lon) * k];
};
const knot = (i: number): V3 => {
  const t = (i / N) * Math.PI * 2;
  const p = 2;
  const q = 3;
  const rr = 1.25 + 0.55 * Math.cos(q * t);
  const c: V3 = [rr * Math.cos(p * t), rr * Math.sin(p * t), 0.55 * Math.sin(q * t)];
  const a = RND[i][1] * Math.PI * 2;
  const tr = 0.2 * Math.sqrt(RND[i][2]);
  return [c[0] + Math.cos(a) * tr, c[1] + Math.sin(a) * tr, c[2] + Math.cos(a + 1.3) * tr];
};
const helix = (i: number): V3 => {
  const rung = RND[i][0] < 0.14;
  const y = (RND[i][1] - 0.5) * 6.4;
  const a = y * 2.1;
  if (rung) {
    const yy = Math.round(y / 0.32) * 0.32;
    const aa = yy * 2.1;
    const u = RND[i][2] * 2 - 1;
    return [Math.cos(aa) * 0.95 * u, yy, Math.sin(aa) * 0.95 * u];
  }
  const s = RND[i][2] < 0.5 ? 0 : Math.PI;
  const j = 0.06;
  return [Math.cos(a + s) * 0.95 + (RND[i][3] - 0.5) * j, y, Math.sin(a + s) * 0.95 + (RND[i][0] - 0.5) * j];
};
const contour = (i: number): V3 => {
  const k = Math.floor(RND[i][0] * 11);
  const th = RND[i][1] * Math.PI * 2;
  const r = (0.25 + k * 0.26) * (1 + 0.09 * Math.sin(3 * th + k * 0.7) + 0.05 * Math.sin(5 * th - k));
  return [Math.cos(th) * r, (RND[i][2] - 0.5) * 0.015, Math.sin(th) * r];
};
const line = (i: number): V3 => [(RND[i][1] - 0.5) * 6.4, (RND[i][2] - 0.5) * 0.02, (RND[i][3] - 0.5) * 0.05];
const burstTarget = (i: number): V3 => {
  // a radiant halo: dense at the point, thinning outwards
  const th = RND[i][1] * Math.PI * 2;
  const k = 0.06 + Math.pow(RND[i][3], 2.2) * 1.15;
  return [Math.cos(th) * k, Math.sin(th) * k - 0.38, (RND[i][2] - 0.5) * 0.4];
};

// word sampled once fonts are ready: returns positions and which are in the full stop
let WORD: {pts: Float32Array; dot: Uint8Array} | null = null;
const sampleWord = () => {
  const w = 1800;
  const h = 700;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true})!;
  g.font = 'italic 520px "OL Serif", serif';
  g.textBaseline = 'alphabetic';
  const tw = g.measureText('more').width;
  const x0 = (w - tw - 120) / 2;
  g.fillStyle = '#ffffff';
  g.fillText('more', x0, 520);
  g.fillStyle = '#ff0000';
  g.beginPath();
  g.arc(x0 + tw + 60, 490, 34, 0, Math.PI * 2);
  g.fill();
  const d = g.getImageData(0, 0, w, h).data;
  const pts: number[] = [];
  const dot: number[] = [];
  const r = rng(9);
  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const o = (y * w + x) * 4;
      if (d[o + 3] > 128) {
        pts.push((x + (r() - 0.5) * 3) / w - 0.5, -(y - h / 2) / w);
        dot.push(d[o + 1] < 80 ? 1 : 0);
      }
    }
  }
  WORD = {pts: new Float32Array(pts), dot: new Uint8Array(dot)};
};
const word = (i: number): V3 => {
  if (!WORD) return line(i);
  const n = WORD.pts.length / 2;
  const j = Math.floor(RND[i][0] * n) % n;
  return [WORD.pts[j * 2] * 3.6, WORD.pts[j * 2 + 1] * 3.6 + 0.1, (RND[i][2] - 0.5) * 0.06];
};
const isDot = (i: number) => {
  if (!WORD) return false;
  const n = WORD.pts.length / 2;
  return WORD.dot[Math.floor(RND[i][0] * n) % n] === 1;
};

type Stage = {at: number; fn: (i: number) => V3; cam: {d: number; az: number; el: number; y: number}; name: string};
const STAGES: Stage[] = [
  {at: M.evolution, fn: burstTarget, cam: {d: 9, az: 0, el: 0, y: 0}, name: 'BURST'},
  {at: M.sphere, fn: sphere, cam: {d: 11.5, az: 30, el: 12, y: 0}, name: 'SPHERE'},
  {at: M.organic, fn: knot, cam: {d: 6.2, az: 70, el: 28, y: 0.2}, name: 'KNOT'},
  {at: M.helix, fn: helix, cam: {d: 9.6, az: 120, el: -8, y: 0}, name: 'HELIX'},
  {at: M.contour, fn: contour, cam: {d: 7.4, az: 220, el: 78, y: 0}, name: 'CONTOUR'},
  {at: M.line, fn: line, cam: {d: 8.6, az: 356, el: 4, y: 0}, name: 'HORIZON'},
  {at: M.word2, fn: word, cam: {d: 8.5, az: 358, el: 0, y: 0}, name: 'MORE'},
];

const stageAt = (f: number) => {
  let k = 0;
  for (let i = 0; i < STAGES.length; i++) if (f >= STAGES[i].at) k = i;
  return k;
};

const camAt = (f: number) => {
  const k = stageAt(f);
  const cur = STAGES[k].cam;
  const prev = STAGES[Math.max(0, k - 1)].cam;
  const p = ease.p4InOut(clamp((f - STAGES[k].at) / 8));
  const drift = (f - STAGES[k].at) * (k === STAGES.length - 1 ? 0.1 : 0.5);
  const az = mix(prev.az, cur.az, p) + drift;
  return {d: mix(prev.d, cur.d, p), az, el: mix(prev.el, cur.el, p), y: mix(prev.y, cur.y, p)};
};

export const Evolution: React.FC = () => {
  const f = useCurrentFrame() + M.evolution - 2;
  const k = stageAt(f);
  return (
    <AbsoluteFill style={{background: '#0A0A0B'}}>
      <ThreeLayer
        frameOffset={M.evolution - 2}
        setup={({width, height}) => {
          const scene = new THREE.Scene();
          scene.background = new THREE.Color('#0A0A0B');
          const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.05, 100);
          const geo = new THREE.BufferGeometry();
          const pos = new Float32Array(N * 3);
          const col = new Float32Array(N * 3).fill(0.95);
          const size = new Float32Array(N);
          for (let i = 0; i < N; i++) size[i] = 0.6 + RND[i][3] * 0.9;
          geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
          geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
          const mat = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexColors: true,
            uniforms: {uScale: {value: 1}},
            vertexShader: /* glsl */ `
              attribute float aSize; varying vec3 vC; varying float vA; uniform float uScale;
              void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
                gl_PointSize = max(1.2, aSize*uScale/-mv.z); vC = color; vA = clamp(2.6/(gl_PointSize*0.4+0.5), .35, 1.); }`,
            fragmentShader: /* glsl */ `
              varying vec3 vC; varying float vA;
              void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.05,d)*vA; gl_FragColor = vec4(vC*a, a); }`,
          });
          const pts = new THREE.Points(geo, mat);
          scene.add(pts);
          return {scene, camera, geo, mat, pos, col};
        }}
        update={(s, fa) => {
          if (!WORD && fa >= M.contour && document.fonts.check('italic 100px "OL Serif"')) sampleWord();
          const cam = s.camera as THREE.PerspectiveCamera;
          const c = camAt(fa);
          const az = (c.az * Math.PI) / 180;
          const el = (c.el * Math.PI) / 180;
          cam.position.set(Math.sin(az) * Math.cos(el) * c.d, Math.sin(el) * c.d + c.y, Math.cos(az) * Math.cos(el) * c.d);
          cam.up.set(0, 1, 0);
          cam.lookAt(0, c.y * 0.5, 0);
          cam.updateProjectionMatrix();
          s.mat.uniforms.uScale.value = (0.013 * 1920) / (2 * Math.tan(((FOV / 2) * Math.PI) / 180));
          const k0 = stageAt(fa);
          const st = STAGES[k0];
          const prevFn = k0 === 0 ? () => [0, -0.38, 0] as V3 : STAGES[k0 - 1].fn;
          const fall = clamp((fa - M.fall) / 8);
          const tr = (fa - st.at) / 30;
          for (let i = 0; i < N; i++) {
            const delay = RND[i][2] * (k0 === 0 ? 2 : 4);
            const p = (k0 === 0 ? ease.expoOut : ease.p4InOut)(clamp((fa - st.at - delay) / (k0 === 0 ? 10 : 8)));
            const a = prevFn(i);
            const b = st.fn(i);
            let x = mix(a[0], b[0], p);
            let y = mix(a[1], b[1], p);
            let z = mix(a[2], b[2], p);
            // living motion inside each state
            if (k0 === 1 || k0 === 2) {
              const ang = tr * (k0 === 1 ? 0.6 : 1.1);
              const cx = Math.cos(ang);
              const sx = Math.sin(ang);
              [x, z] = [x * cx - z * sx, x * sx + z * cx];
            }
            if (fall > 0) {
              const g = fall * fall * (5 + RND[i][1] * 5);
              y -= g;
              x += (RND[i][0] - 0.5) * fall * 0.8;
            }
            s.pos[i * 3] = x;
            s.pos[i * 3 + 1] = y;
            s.pos[i * 3 + 2] = z;
            const orange = k0 === STAGES.length - 1 && isDot(i) && p > 0.5;
            s.col[i * 3] = orange ? 1.0 : 0.95;
            s.col[i * 3 + 1] = orange ? 0.3 : 0.95;
            s.col[i * 3 + 2] = orange ? 0.11 : 0.93;
          }
          s.geo.attributes.position.needsUpdate = true;
          s.geo.attributes.color.needsUpdate = true;
        }}
      />
      <div style={{position: 'absolute', left: 64, top: 1600, fontFamily: MONO, fontSize: 21, letterSpacing: '0.2em', color: 'rgba(243,242,238,.75)'}}>
        {`STATE ${String(k + 1).padStart(2, '0')} / 07 — ${STAGES[k].name}`}
      </div>
      <div style={{position: 'absolute', left: 64, right: 64, top: 1640, height: 2, background: 'rgba(243,242,238,.15)'}}>
        <div style={{height: 2, width: `${clamp((f - M.evolution) / (M.fall - M.evolution)) * 100}%`, background: '#F3F2EE'}} />
      </div>
    </AbsoluteFill>
  );
};
