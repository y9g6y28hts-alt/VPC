import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {studioEnv} from '../../../engines/studio';
import {clamp, ease, keys, mix, prog, rng} from '../../../lib/ease';
import {MONO, SERIF} from '../../../lib/fonts';
import {Rise} from '../../../lib/type';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {M} from '../timeline';

/**
 * S05 · TECHNOLOGY — the identity mark's silhouette is matched by a machined
 * cube (64 cubelets) seen through a 3° lens. A dolly-zoom widens the lens
 * while the block turns; it splits into strata, the cubelets fly into an 8×8
 * field of bars driven by a travelling data wave, while 3D-tracked labels
 * follow individual cubelets. A rack focus hands the frame to the type.
 */

const W = 1080;
const H = 1920;
const N = 4;
const CELL = 0.5;
const GRID = 0.62;
const FLOOR = -1;
const K = 5.226; // D·tan(fov/2) that keeps the cube silhouette at R = 300 px

// ── deterministic state, shared by the GL update and the DOM labels ──
const camState = (f: number) => {
  const fov = keys(f, [[M.tech, 3], [M.tech + 2, 3], [M.split, 50], [M.wave + 8, 40], [M.rack + 26, 40]], ease.p4InOut);
  const az = keys(f, [[M.tech, 45], [M.split, 45], [M.wave + 10, 28], [M.rack + 26, 18]], ease.p3InOut);
  const el = keys(f, [[M.tech, 35.264], [M.split, 35.264], [M.wave + 10, 26], [M.rack + 26, 22]], ease.p3InOut);
  const zoom = keys(f, [[M.tech, 1], [M.split, 1], [M.wave + 10, 0.92], [M.rack + 26, 0.74]], ease.p3InOut);
  const D = (K / Math.tan(((fov / 2) * Math.PI) / 180)) * zoom;
  const tgtY = keys(f, [[M.split, 0], [M.wave + 10, -0.2]]);
  const a = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  const pos = new THREE.Vector3(Math.cos(e) * Math.sin(a) * D, Math.sin(e) * D + tgtY, Math.cos(e) * Math.cos(a) * D);
  return {fov, pos, target: new THREE.Vector3(0, tgtY, 0), D};
};

const R = rng(11);
const CUBES = Array.from({length: N * N * N}, (_, m) => {
  const i = m % N;
  const j = Math.floor(m / N) % N;
  const l = Math.floor(m / (N * N));
  const base = new THREE.Vector3((i - 1.5) * CELL, (j - 1.5) * CELL, (l - 1.5) * CELL);
  // grid slot: shuffle so the flight crosses
  return {base, i, j, l, rot: new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5), delay: R() * 8, slot: 0};
});
{
  const order = CUBES.map((_, m) => m).sort((a, b) => CUBES[a].base.x + CUBES[a].base.z * 0.7 - (CUBES[b].base.x + CUBES[b].base.z * 0.7));
  order.forEach((m, s) => (CUBES[m].slot = s));
}

const barH = (gx: number, gz: number, f: number) => {
  const t = (f - M.wave) / 30;
  return 0.3 + 1.7 * (0.5 + 0.5 * Math.sin(gx * 0.75 + gz * 0.45 - t * 4.2)) * (0.65 + 0.35 * Math.sin(gz * 1.3 + gx * 0.2 + t * 1.3));
};

const cubeState = (m: number, f: number) => {
  const c = CUBES[m];
  const turn = keys(f, [[M.tech + 2, 0], [M.split, Math.PI], [M.wave, Math.PI + 0.5]], ease.p4InOut);
  // split: strata separate along y, then radial
  const sp = ease.p4InOut(clamp((f - M.split - c.j * 1.2) / 14));
  const p = c.base.clone();
  p.y += (c.j - 1.5) * 0.5 * sp;
  p.multiplyScalar(1 + 0.55 * sp);
  p.applyAxisAngle(new THREE.Vector3(0, 1, 0), turn + (c.j - 1.5) * 0.35 * sp);
  const rot = c.rot.clone().multiplyScalar(1.4 * Math.sin(sp * Math.PI) * 0.6);
  rot.y += turn + (c.j - 1.5) * 0.35 * sp;
  // fly to the 8×8 field
  const q = ease.p4InOut(clamp((f - M.wave + 6 - c.delay) / 16));
  const gx = c.slot % 8;
  const gz = Math.floor(c.slot / 8);
  const h = barH(gx, gz, f);
  const target = new THREE.Vector3((gx - 3.5) * GRID, FLOOR + h / 2, (gz - 3.5) * GRID);
  const pos = p.clone().lerp(target, q);
  pos.y += Math.sin(q * Math.PI) * 1.2;
  const scale = new THREE.Vector3(1, mix(1, h / CELL, q), 1).multiplyScalar(mix(1, 1.05, q));
  const r = new THREE.Euler(rot.x * (1 - q), mix(rot.y, 0, q), rot.z * (1 - q));
  return {pos, r, scale, gx, gz, h, q};
};

const LABELS: Array<{m: number; title: string; value: (f: number) => string; dx: number; dy: number}> = [
  {m: 63, title: 'EDGE NODE 04', value: (f) => `${(11 + 3 * Math.sin(f * 0.4)).toFixed(1)} MS`, dx: 150, dy: -210},
  {m: 0, title: 'THROUGHPUT', value: (f) => `${(1.18 + 0.06 * Math.sin(f * 0.3)).toFixed(2)} GB/S`, dx: -330, dy: 170},
  {m: 22, title: 'MODEL', value: () => 'V3.2 · SYNCED', dx: -360, dy: -260},
  {m: 45, title: 'UPTIME', value: () => '99.98 %', dx: 210, dy: 200},
];

export const Technology: React.FC = () => {
  const f = useCurrentFrame() + M.tech - 4;
  const cam = camState(f);
  const pc = new THREE.PerspectiveCamera(cam.fov, W / H, 0.5, cam.D + 60);
  pc.position.copy(cam.pos);
  pc.lookAt(cam.target);
  pc.updateMatrixWorld();
  const project = (v: THREE.Vector3) => {
    const p = v.clone().project(pc);
    return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H];
  };
  const rackP = ease.p3InOut(clamp((f - M.rack) / 12));
  const glBlur = rackP * 9;
  const fadeIn = prog(f, M.tech - 4, 6, ease.p2Out);

  return (
    <AbsoluteFill style={{background: '#0A0A0B', opacity: fadeIn}}>
      <ThreeLayer
        frameOffset={M.tech - 4}
        style={{filter: glBlur > 0.2 ? `blur(${glBlur}px)` : undefined, transform: `scale(${1 + rackP * 0.04})`}}
        exposure={1.05}
        setup={({renderer}) => {
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          const scene = new THREE.Scene();
          scene.background = new THREE.Color('#0A0A0B');
          scene.environment = studioEnv(renderer, {
            wall: '#151517',
            ground: '#0b0b0c',
            boxes: [
              [0, 7, 0, 8, 8, 2.2],
              [-4.2, -3.6, 4.2, 5, 4, 0.8],
              [4.6, 1.2, -4.6, 1.0, 6, 1.6],
              [-6, 2, -3, 1.2, 7, 3],
            ],
          });
          const camera = new THREE.PerspectiveCamera(3, W / H, 0.5, 300);
          const geo = new RoundedBoxGeometry(CELL * 0.985, CELL * 0.985, CELL * 0.985, 3, 0.028);
          const mat = new THREE.MeshStandardMaterial({color: '#bfbfc3', metalness: 0.8, roughness: 0.3, envMapIntensity: 0.45});
          const mesh = new THREE.InstancedMesh(geo, mat, CUBES.length);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          scene.add(mesh);
          // signal cubelet: the one node that carries the brand point
          const hot = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color: '#FF4D1C', metalness: 0.2, roughness: 0.35, emissive: '#FF4D1C', emissiveIntensity: 0.35}));
          hot.castShadow = true;
          scene.add(hot);
          // key from above, a little toward +z: top face brightest, +z (screen-left) mid, +x (screen-right) dark
          const sun = new THREE.DirectionalLight('#ffffff', 2.6);
          sun.position.set(0.6, 9, 4.2);
          sun.castShadow = true;
          sun.shadow.mapSize.set(2048, 2048);
          Object.assign(sun.shadow.camera, {left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30});
          sun.shadow.radius = 6;
          scene.add(sun);
          const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({opacity: 0}));
          floor.rotation.x = -Math.PI / 2;
          floor.position.y = FLOOR;
          floor.receiveShadow = true;
          scene.add(floor);
          // floor survey grid
          const gpts: number[] = [];
          for (let g = -6; g <= 6; g++) {
            gpts.push(g * GRID - GRID / 2, FLOOR + 0.002, -6 * GRID, g * GRID - GRID / 2, FLOOR + 0.002, 6 * GRID);
            gpts.push(-6 * GRID, FLOOR + 0.002, g * GRID - GRID / 2, 6 * GRID, FLOOR + 0.002, g * GRID - GRID / 2);
          }
          const gg = new THREE.BufferGeometry();
          gg.setAttribute('position', new THREE.Float32BufferAttribute(gpts, 3));
          const gridMat = new THREE.LineBasicMaterial({color: '#F3F2EE', transparent: true, opacity: 0});
          scene.add(new THREE.LineSegments(gg, gridMat));
          // data dust
          const NP = 2600;
          const pr = rng(5);
          const pp = new Float32Array(NP * 3);
          for (let i = 0; i < NP; i++) {
            pp[i * 3] = (pr() - 0.5) * 9;
            pp[i * 3 + 1] = pr() * 6;
            pp[i * 3 + 2] = (pr() - 0.5) * 9;
          }
          const pg = new THREE.BufferGeometry();
          pg.setAttribute('position', new THREE.BufferAttribute(pp.slice(), 3));
          const sprite = document.createElement('canvas');
          sprite.width = sprite.height = 64;
          const sc = sprite.getContext('2d')!;
          const grd = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
          grd.addColorStop(0, 'rgba(255,255,255,1)');
          grd.addColorStop(0.35, 'rgba(255,255,255,.6)');
          grd.addColorStop(1, 'rgba(255,255,255,0)');
          sc.fillStyle = grd;
          sc.fillRect(0, 0, 64, 64);
          const pm = new THREE.PointsMaterial({size: 0.035, map: new THREE.CanvasTexture(sprite), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, color: '#F3F2EE'});
          const points = new THREE.Points(pg, pm);
          scene.add(points);
          return {scene, camera, mesh, hot, floor, gridMat, pm, pg, pp};
        }}
        update={(s, fr) => {
          const c = camState(fr);
          const cam = s.camera as THREE.PerspectiveCamera;
          cam.fov = c.fov;
          cam.far = c.D + 60;
          cam.near = Math.max(0.1, c.D - 30);
          cam.position.copy(c.pos);
          cam.lookAt(c.target);
          cam.updateProjectionMatrix();
          const dummy = new THREE.Object3D();
          for (let m = 0; m < CUBES.length; m++) {
            const st = cubeState(m, fr);
            dummy.position.copy(st.pos);
            dummy.rotation.copy(st.r);
            dummy.scale.copy(st.scale);
            dummy.updateMatrix();
            if (m === 27) {
              s.hot.position.copy(st.pos);
              s.hot.rotation.copy(st.r);
              s.hot.scale.copy(st.scale);
              const hv = prog(fr, M.split + 4, 8);
              s.hot.visible = hv > 0;
              dummy.scale.multiplyScalar(hv > 0 ? 0 : 1);
              dummy.updateMatrix();
            }
            s.mesh.setMatrixAt(m, dummy.matrix);
          }
          s.mesh.instanceMatrix.needsUpdate = true;
          (s.floor.material as THREE.ShadowMaterial).opacity = 0.55 * prog(fr, M.split, 14);
          s.gridMat.opacity = 0.1 * prog(fr, M.wave, 14);
          s.pm.opacity = 0.75 * prog(fr, M.split + 6, 16);
          const pos = s.pg.attributes.position as THREE.BufferAttribute;
          const t = (fr - M.tech) / 30;
          for (let i = 0; i < pos.count; i++) {
            const y0 = s.pp[i * 3 + 1];
            pos.setY(i, FLOOR + ((y0 + t * (0.25 + (i % 7) * 0.05)) % 6));
          }
          pos.needsUpdate = true;
        }}
      />
      {/* 3D-tracked labels */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: rackP > 0.02 ? `blur(${rackP * 6}px)` : undefined, opacity: 1 - rackP * 0.6}}>
        {LABELS.map((L, i) => {
          const st = cubeState(L.m, f);
          const [x, y] = project(st.q > 0.5 ? st.pos.clone().setY(FLOOR + st.h) : st.pos);
          const a = ease.p3Out(clamp((f - M.labels - i * 3) / 8));
          if (a <= 0) return null;
          const lx = x + L.dx * a;
          const ly = y + L.dy * a;
          return (
            <g key={i} opacity={a}>
              <circle cx={x} cy={y} r={7} fill="none" stroke="#F3F2EE" strokeWidth={1.5} />
              <circle cx={x} cy={y} r={2.5} fill="#F3F2EE" />
              <polyline points={`${x},${y} ${lx},${ly} ${lx + (L.dx > 0 ? 40 : -40)},${ly}`} fill="none" stroke="rgba(243,242,238,.7)" strokeWidth={1.3} />
            </g>
          );
        })}
      </svg>
      {LABELS.map((L, i) => {
        const st = cubeState(L.m, f);
        const [x, y] = project(st.q > 0.5 ? st.pos.clone().setY(FLOOR + st.h) : st.pos);
        const a = ease.p3Out(clamp((f - M.labels - i * 3) / 8));
        if (a <= 0) return null;
        const lx = x + L.dx * a + (L.dx > 0 ? 50 : -50);
        const ly = y + L.dy * a;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: lx,
              top: ly - 24,
              transform: `translateX(${L.dx > 0 ? 0 : -100}%)`,
              fontFamily: MONO,
              color: '#F3F2EE',
              opacity: a * (1 - rackP * 0.6),
              filter: rackP > 0.02 ? `blur(${rackP * 6}px)` : undefined,
              textAlign: L.dx > 0 ? 'left' : 'right',
            }}
          >
            <div style={{fontSize: 15, letterSpacing: '0.18em', color: 'rgba(243,242,238,.6)'}}>{L.title}</div>
            <div style={{fontSize: 26, letterSpacing: '0.04em', marginTop: 4}}>{L.value(f)}</div>
          </div>
        );
      })}
      {/* rack focus hands the frame to the type */}
      <div style={{position: 'absolute', left: 64, top: 1204, fontFamily: MONO, fontSize: 19, letterSpacing: '0.18em', color: 'rgba(243,242,238,.65)', opacity: prog(f, M.rack - 6, 8)}}>05 — TECHNOLOGY</div>
      <Rise text="Engineered" start={M.rack - 6 - (M.tech - 4)} x={60} y={1250} size={140} stagger={1} dur={14} color="#F3F2EE" weight={600} wdth={[75, 100]} />
      <Rise text="to perform." start={M.rack - 2 - (M.tech - 4)} x={60} y={1390} size={140} stagger={1} dur={14} color="#F3F2EE" weight={400} family={SERIF} italic tracking={-0.02} />
    </AbsoluteFill>
  );
};
