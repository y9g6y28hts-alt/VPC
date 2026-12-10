import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {studioEnv} from '../../../engines/studio';
import {clamp, ease, keys, prog} from '../../../lib/ease';
import {MONO} from '../../../lib/fonts';
import {Rise} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S05 · WE CREATE — matter being born. A liquid-chrome form rises out of the
 * paper and keeps reshaping itself, then calms into a perfect sphere whose
 * silhouette becomes the ink circle that opens the next world (match cut).
 */
const FOV = 30;
const DIST = 8;
const R = 0.8;
const CY = -0.42; // world y of the form; the camera looks at the origin

const shape = (x: number, y: number, z: number, t: number, a: number) =>
  1 +
  a *
    (0.34 * Math.sin(3.1 * x + 2.0 * t) * Math.sin(2.7 * y + 1.3 * t + 1.0) +
      0.24 * Math.sin(4.3 * z + 1.7 * t + x * 2.0) +
      0.13 * Math.sin(7.1 * (x + y) - 2.4 * t) +
      0.07 * Math.sin(9.3 * y - z * 5.0 + 3.1 * t));

// Project the sphere silhouette so the ink circle matches it to the pixel.
const focal = 960 / Math.tan((FOV * Math.PI) / 360);
const circleR = (focal * R) / Math.sqrt(DIST * DIST - R * R);
const circleY = 960 - (focal * CY) / DIST;

export const Create: React.FC = () => {
  const f = useCurrentFrame() + M.create; // absolute frame
  const rise = prog(f, M.create - 2, 22, ease.expoOut);
  const amp = keys(f, [[M.create, 0.42], [M.blobSettle, 0.2], [M.toCircle, 0.12], [M.toCircle + 7, 0]], ease.p3InOut);
  const ink = prog(f, M.toCircle + 5, 4, ease.p2Out);
  const iris = prog(f, M.iris, 7, ease.expoIn);
  const shadowK = clamp(rise * 1.1) * (1 - ink);

  return (
    <AbsoluteFill
      style={{background: 'radial-gradient(ellipse 120% 70% at 50% 30%, #FAFAF8 0%, #F3F2EE 48%, #E2E1DC 100%)'}}
    >
      {/* contact shadow on the paper sweep */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 300,
          top: circleY + circleR + 70,
          width: 600,
          height: 90,
          borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(20,20,22,.30), rgba(20,20,22,0))',
          opacity: shadowK,
          transform: `scale(${0.7 + 0.3 * rise})`,
          filter: 'blur(6px)',
        }}
      />
      <ThreeLayer
        transparent
        setup={({renderer, width, height}) => {
          const scene = new THREE.Scene();
          scene.environment = studioEnv(renderer, {wall: '#2a2a2d', ground: '#cfcfcb'});
          const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.1, 50);
          camera.position.set(0, 0, DIST);
          camera.lookAt(0, 0, 0);
          const geo = new THREE.IcosahedronGeometry(R, 48);
          const base = Float32Array.from(geo.attributes.position.array as Float32Array);
          const mat = new THREE.MeshPhysicalMaterial({color: '#f0f1f2', metalness: 1, roughness: 0.06, envMapIntensity: 1.15});
          const mesh = new THREE.Mesh(geo, mat);
          scene.add(mesh);
          return {scene, camera, mesh, geo, base};
        }}
        update={(s, frame) => {
          const fa = frame + M.create;
          const t = fa / 30;
          const a = keys(fa, [[M.create, 0.42], [M.blobSettle, 0.2], [M.toCircle, 0.12], [M.toCircle + 7, 0]], ease.p3InOut);
          const pos = s.geo.attributes.position.array as Float32Array;
          for (let i = 0; i < pos.length; i += 3) {
            const x = s.base[i] / R;
            const y = s.base[i + 1] / R;
            const z = s.base[i + 2] / R;
            const k = shape(x, y, z, t * 1.4, a);
            pos[i] = s.base[i] * k;
            pos[i + 1] = s.base[i + 1] * k;
            pos[i + 2] = s.base[i + 2] * k;
          }
          s.geo.attributes.position.needsUpdate = true;
          s.geo.computeVertexNormals();
          const r = prog(fa, M.create - 2, 22, ease.expoOut);
          s.mesh.position.y = CY - 3.4 * (1 - r);
          s.mesh.rotation.y = t * 0.6;
          s.mesh.rotation.x = 0.25 * Math.sin(t * 0.8);
        }}
      />
      {/* the sphere turns into an ink circle, then opens like an iris */}
      <div
        style={{
          position: 'absolute',
          left: 540 - circleR,
          top: circleY - circleR,
          width: circleR * 2,
          height: circleR * 2,
          borderRadius: '50%',
          background: '#0A0A0B',
          opacity: ink,
          transform: `scale(${1 + iris * 6.2})`,
        }}
      />
      <div style={{opacity: 1 - iris}}>
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 318,
            fontFamily: MONO,
            fontSize: 26,
            letterSpacing: '0.14em',
            color: '#0A0A0B',
            opacity: prog(f, M.createWord - 4, 8),
          }}
        >
          WE —
        </div>
        <Rise text="CREATE." start={M.createWord - M.create} x={60} y={352} size={214} wdth={[76, 100]} color="#0A0A0B" />
      </div>
    </AbsoluteFill>
  );
};

export const CREATE_CIRCLE = {r: circleR, y: circleY};
