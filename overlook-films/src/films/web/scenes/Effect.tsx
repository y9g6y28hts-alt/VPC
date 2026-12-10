import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {clamp, ease, keys, mix, prog} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {M} from '../timeline';

/**
 * S06 · THE OVERLOOK EFFECT — everything the film has shown (paper, contour,
 * the point, rising) becomes one object: a paper relief model built layer by
 * layer under raking light. The camera starts at ground level among the rising
 * strata and cranes up to the aerial view; the point lands on the summit.
 * S07 · FINAL REVEAL — seen from above, the relief compresses into a single
 * line of light: the horizon of the mark. The point rises above it, the
 * wordmark climbs out of the horizon, and the promise is set beneath.
 */
const SEG = 300;
const SIZE = 8.4;
const LEVELS = 14;
const HTOP = 2.1;
const LH = HTOP / LEVELS;

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => {
  let s = 0;
  let a = 0.5;
  for (let i = 0; i < 5; i++) {
    s += a * vnoise(x, y);
    x = x * 2.03 + 1.7;
    y = y * 2.03 - 0.4;
    a *= 0.5;
  }
  return s;
};
const height = (x: number, z: number) => {
  const r2 = x * x + z * z;
  let h = 0.92 * Math.exp(-r2 / (2 * 1.55 * 1.55));
  h += 0.18 * Math.exp(-((x - 2.2) ** 2 + (z + 1.4) ** 2) / 1.1);
  h += 0.14 * Math.exp(-((x + 2.4) ** 2 + (z - 1.9) ** 2) / 1.4);
  h += 0.22 * (fbm(x * 0.55 + 3.1, z * 0.55 - 1.2) - 0.45);
  h *= 1 - clamp((Math.max(Math.abs(x), Math.abs(z)) - 3.3) / 0.8);
  return clamp(h, 0, 1);
};
const terrace = (h: number) => {
  const v = h * LEVELS;
  const fl = Math.floor(v);
  const t = v - fl;
  const s = clamp((t - 0.9) / 0.1);
  return (fl + s * s * (3 - 2 * s)) * LH;
};

// summit: the highest grid point (computed once, shared with the DOM)
const SUMMIT = (() => {
  let best = {x: 0, z: 0, h: -1};
  for (let i = 0; i <= 120; i++)
    for (let j = 0; j <= 120; j++) {
      const x = -1.5 + (3 * i) / 120;
      const z = -1.5 + (3 * j) / 120;
      const h = height(x, z);
      if (h > best.h) best = {x, z, h};
    }
  return best;
})();

const camPath = (f: number) => {
  const k = (pts: Array<[number, number]>) => keys(f, pts, ease.p3InOut);
  const az = k([[M.effect - 4, 35], [M.summit, 70], [M.aerial, 95], [M.reveal + 10, 100]]);
  const el = k([[M.effect - 4, 34], [M.layers + 26, 22], [M.summit, 42], [M.aerial, 89.4], [M.reveal + 10, 89.4]]);
  const d = k([[M.effect - 4, 21], [M.layers + 26, 9.0], [M.summit, 8.8], [M.aerial, 10.5], [M.reveal + 10, 13]]);
  const ty = k([[M.effect - 4, 0.2], [M.summit, 0.6], [M.aerial, 0.0]]);
  return {az, el, d, ty};
};

export const Effect: React.FC = () => {
  const f = useCurrentFrame() + M.effect - 4;
  const built = clamp((f - M.layers) / (M.summit - 6 - M.layers));
  const elevation = Math.round(ease.p3InOut(built) * 2480);
  const flatten = ease.p4InOut(clamp((f - M.reveal) / 14));
  const handover = prog(f, M.reveal + 12, 4);
  return (
    <AbsoluteFill style={{opacity: prog(f, M.effect - 4, 6)}}>
      <AbsoluteFill style={{opacity: 1 - handover, background: '#0A0A0B'}}>
        <ThreeLayer
          frameOffset={M.effect - 4}
          exposure={1.1}
          setup={({renderer, width, height: hh}) => {
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            const scene = new THREE.Scene();
            scene.background = new THREE.Color('#0A0A0B');
            scene.fog = new THREE.Fog('#0A0A0B', 14, 30);
            const camera = new THREE.PerspectiveCamera(38, width / hh, 0.05, 60);
            const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
            geo.rotateX(-Math.PI / 2);
            const pos = geo.attributes.position.array as Float32Array;
            const target = new Float32Array(pos.length / 3);
            // the model is a cut-out: only the island's footprint exists, the rest is the void
            const col = new Float32Array((pos.length / 3) * 4);
            for (let i = 0; i < target.length; i++) {
              const hv = height(pos[i * 3], pos[i * 3 + 2]);
              target[i] = terrace(hv);
              const px = pos[i * 3];
              const pz = pos[i * 3 + 2];
              const th = Math.atan2(pz, px);
              const R = 2.85 + 0.22 * Math.sin(3 * th + 1.1) + 0.12 * Math.sin(5 * th - 2.0) + 0.06 * Math.sin(9 * th + 0.4);
              col.set([0.933, 0.925, 0.902, clamp((R - Math.hypot(px, pz)) * 6 + 0.5)], i * 4);
              void hv;
            }
            geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
            const mat = new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, alphaTest: 0.5, roughness: 0.93, metalness: 0});
            const mesh = new THREE.Mesh(geo, mat);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            scene.add(mesh);
            const sun = new THREE.DirectionalLight('#fff6ea', 2.7);
            sun.position.set(-6, 3.2, 2.5);
            sun.castShadow = true;
            sun.shadow.mapSize.set(4096, 4096);
            Object.assign(sun.shadow.camera, {left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 0.5, far: 25});
            sun.shadow.bias = -0.0004;
            sun.shadow.normalBias = 0.02;
            scene.add(sun);
            scene.add(new THREE.HemisphereLight('#e6e8ee', '#3a3a3e', 0.95));
            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 32, 16), new THREE.MeshStandardMaterial({color: '#FF4D1C', emissive: '#FF4D1C', emissiveIntensity: 0.5, roughness: 0.4}));
            dot.castShadow = true;
            scene.add(dot);
            const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.115, 64), new THREE.MeshBasicMaterial({color: '#FF4D1C', transparent: true, opacity: 0, side: THREE.DoubleSide}));
            ring.rotation.x = -Math.PI / 2;
            scene.add(ring);
            return {scene, camera, geo, pos, target, mesh, dot, ring};
          }}
          update={(s, fa) => {
            // build: the stack grows one sheet at a time, each sheet rising into place
            const b = clamp((fa - M.layers) / (M.summit - 6 - M.layers)) * LEVELS;
            const kk = Math.floor(b);
            const top = (kk + ease.p3Out(b - kk)) * LH;
            const n = s.target.length;
            for (let i = 0; i < n; i++) s.pos[i * 3 + 1] = Math.min(s.target[i], top);
            s.geo.attributes.position.needsUpdate = true;
            s.geo.computeVertexNormals();
            // reveal: compress the relief along the screen's vertical axis into a horizon line
            const fl = ease.p4InOut(clamp((fa - M.reveal) / 14));
            s.mesh.scale.set(1 - 0.35 * fl, 1, 1 - 0.997 * fl);
            // the point drops onto the summit
            const sy = terrace(SUMMIT.h);
            const drop = ease.p3In(clamp((fa - M.summit + 10) / 10));
            s.dot.position.set(SUMMIT.x * (1 - 0.35 * fl), mix(sy + 3.5, sy + 0.075, drop), SUMMIT.z * (1 - 0.997 * fl));
            s.dot.visible = fa >= M.summit - 10;
            const rp = clamp((fa - M.summit) / 14);
            s.ring.position.set(SUMMIT.x, sy + 0.005, SUMMIT.z);
            s.ring.scale.setScalar(1 + rp * 7);
            (s.ring.material as THREE.MeshBasicMaterial).opacity = rp > 0 && rp < 1 ? 0.8 * (1 - rp) : 0;
            // camera crane
            const c = camPath(fa);
            const az = (c.az * Math.PI) / 180;
            const el = (c.el * Math.PI) / 180;
            const cam = s.camera as THREE.PerspectiveCamera;
            cam.position.set(Math.sin(az) * Math.cos(el) * c.d, Math.sin(el) * c.d + c.ty, Math.cos(az) * Math.cos(el) * c.d);
            if (c.el > 80) cam.up.set(0, 0, -1);
            else cam.up.set(0, 1, 0);
            cam.lookAt(SUMMIT.x * (c.el / 90), c.ty, SUMMIT.z * (c.el / 90));
            cam.updateProjectionMatrix();
          }}
        />
      </AbsoluteFill>
      {/* elevation counter */}
      <div style={{position: 'absolute', left: 64, top: 260, color: '#F3F2EE', mixBlendMode: 'difference', opacity: prog(f, M.layers, 8) * (1 - prog(f, M.aerial, 10))}}>
        <div style={{fontFamily: MONO, fontSize: 21, letterSpacing: '0.22em', color: 'rgba(243,242,238,.7)'}}>ELEVATION</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 168, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 10, fontVariantNumeric: 'tabular-nums', fontVariationSettings: `'wdth' ${mix(75, 100, built)}`}}>
          +{elevation.toLocaleString('en-US')}
          <span style={{fontSize: 60, color: 'rgba(243,242,238,.6)', marginLeft: 12}}>m</span>
        </div>
        <div style={{fontFamily: MONO, fontSize: 19, letterSpacing: '0.18em', marginTop: 16, color: 'rgba(243,242,238,.6)'}}>{`LAYER ${String(Math.min(LEVELS, Math.floor(built * LEVELS) + 1)).padStart(2, '0')} / ${LEVELS}`}</div>
      </div>
      {f >= M.reveal && <Reveal f={f} flatten={flatten} />}
    </AbsoluteFill>
  );
};

const LINE_W = 210;
const LINE_T = 16;
const DOT_R = 30;
const GAP = 78;

const Reveal: React.FC<{f: number; flatten: number}> = ({f}) => {
  const take = prog(f, M.reveal + 12, 4);
  const contract = ease.p4InOut(clamp((f - M.reveal - 12) / 16));
  const settle = ease.p3InOut(clamp((f - M.dotRise) / 30));
  const lineY = mix(960, 870, settle);
  const lw = mix(980, LINE_W, contract);
  const lt = mix(3, LINE_T, ease.p3InOut(clamp((f - M.reveal - 18) / 12)));
  const dotP = ease.expoOut(clamp((f - M.dotRise) / 10));
  const dotR = mix(12, DOT_R, dotP);
  const dotY = mix(lineY - 12, lineY - lt / 2 - GAP, dotP);
  const fadeOut = prog(f, M.end - 8, 8, ease.p2Out);
  const tagline = 'WE ELEVATE BRANDS.';
  return (
    <AbsoluteFill style={{opacity: take}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: lineY, height: 1, background: 'rgba(243,242,238,.1)', opacity: contract}} />
      <div style={{position: 'absolute', left: 540 - lw / 2, top: lineY - lt / 2, width: lw, height: lt, background: '#F3F2EE', boxShadow: `0 0 ${22 * (1 - contract)}px rgba(255,255,255,${0.4 * (1 - contract)})`}} />
      <div style={{position: 'absolute', left: 540 - dotR, top: dotY - dotR, width: dotR * 2, height: dotR * 2, borderRadius: '50%', background: '#FF4D1C'}} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: lineY + 66, height: 190, overflow: 'hidden', display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', fontFamily: SANS, fontWeight: 640, fontSize: 158, letterSpacing: '0.06em', paddingLeft: '0.06em', lineHeight: 1.1, color: '#F3F2EE'}}>
          {Array.from('OVERLOOK').map((c, i) => {
            const p = ease.expoOut(clamp((f - M.wordmark - Math.abs(i - 3.5) * 1.6) / 18));
            return (
              <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, fontVariationSettings: `'wdth' ${mix(75, 100, ease.p3InOut(clamp((f - M.wordmark - 2) / 24)))}`}}>
                {c}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: lineY + 292, height: 48, overflow: 'hidden', display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', fontFamily: MONO, fontSize: 34, letterSpacing: '0.32em', paddingLeft: '0.32em', color: '#E2E1DC'}}>
          {Array.from(tagline).map((c, i) => {
            const p = ease.expoOut(clamp((f - M.tagline - i * 0.45) / 12));
            return (
              <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, whiteSpace: 'pre'}}>
                {c}
              </span>
            );
          })}
        </div>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
