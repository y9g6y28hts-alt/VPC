import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {studioEnv} from '../../../engines/studio';
import {clamp, ease, keys, mix, prog} from '../../../lib/ease';
import {MONO} from '../../../lib/fonts';
import {Decode} from '../../../lib/type';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {M} from '../timeline';

/**
 * S03 · PERCEPTION — the ink ring of the identity sheet is matched by a
 * torus seen face-on. It turns to reveal its volume and changes substance
 * three times through a swept, organic dissolve with a hot edge: matte black
 * ceramic on paper → brushed aluminium on ink → optical glass that refracts
 * the word behind it. Then the camera dives through its hole.
 */
const FOV = 30;
const D0 = 13.93; // face-on distance where the outer rim projects to r = 270 px
const TR = 0.75;
const TT = 0.3;

const DISSOLVE_HEAD = /* glsl */ `
varying vec3 vObj;
uniform float uT;
uniform float uSide;
uniform vec3 uEdge;
float h3(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h3(i+vec3(0,0,0)),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y), f.z); }
float dfield(){ vec3 p = vObj; float n = vn(p*3.1)*0.6 + vn(p*7.3)*0.3 + vn(p*15.0)*0.1;
  return (p.x*0.38 + p.y*0.26 + 0.5) + (n - 0.5)*0.42; }
`;

const withDissolve = <T extends THREE.Material>(mat: T, side: 1 | -1, edge: string) => {
  const u = {uT: {value: side === 1 ? -1 : 2}, uSide: {value: side as number}, uEdge: {value: new THREE.Color(edge)}};
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + DISSOLVE_HEAD)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat dd = dfield() - uT; if (uSide * dd < 0.0) discard;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uEdge * smoothstep(0.035, 0.0, abs(dd)) * 2.2;');
  };
  mat.customProgramCacheKey = () => `dissolve${side}${edge}`;
  return {mat, u};
};

const drawText = (c: HTMLCanvasElement, a: number) => {
  const g = c.getContext('2d')!;
  g.globalAlpha = 1;
  g.fillStyle = '#0A0A0B';
  g.fillRect(0, 0, c.width, c.height);
  g.globalAlpha = a;
  g.fillStyle = '#F3F2EE';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `italic 330px "OL Serif", serif`;
  g.fillText('perception', 1024, 1450);
  g.font = `400 46px "OL Mono", monospace`;
  (g as CanvasRenderingContext2D & {letterSpacing: string}).letterSpacing = '14px';
  g.fillText('HOW A BRAND IS SEEN IS WHAT IT IS', 1024, 1720);
};
const textTexture = () => {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 3072;
  drawText(c, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return {t, c};
};

const shapeK = (x: number, y: number, z: number, t: number, a: number) =>
  1 + a * (0.5 * Math.sin(2.3 * x + 1.1 * t) * Math.sin(2.1 * y - 0.8 * t + 1.3) + 0.3 * Math.sin(3.7 * z + 2.1 * x + 1.4 * t));

export const Perception: React.FC = () => {
  const f = useCurrentFrame() + M.perception - 4;
  const bgInk = ease.p3InOut(clamp((f - M.toMetal - 4) / 18));
  const label = f < M.toMetal + 10 ? 0 : f < M.toGlass + 10 ? 1 : 2;
  const labels = ['Material 01 — matte ceramic', 'Material 02 — brushed aluminium', 'Material 03 — optical glass'];
  const starts = [M.perception + 4, M.toMetal + 10, M.toGlass + 10];
  const fadeIn = prog(f, M.perception - 4, 5);
  const g = Math.round(mix(243, 10, bgInk));
  return (
    <AbsoluteFill style={{background: `rgb(${g},${Math.round(mix(242, 10, bgInk))},${Math.round(mix(238, 11, bgInk))})`, opacity: fadeIn}}>
      <ThreeLayer
        frameOffset={M.perception - 4}
        exposure={1.0}
        setup={({renderer, width, height}) => {
          const scene = new THREE.Scene();
          scene.background = new THREE.Color('#F3F2EE');
          scene.environment = studioEnv(renderer, {
            wall: '#1c1c1f',
            ground: '#0c0c0d',
            boxes: [
              [0, 5, 1, 8, 1.6, 7],
              [-5, 1, 2, 1.0, 7, 9],
              [5, 0.5, -1, 0.8, 6, 5],
              [0, -1, 6, 5, 1.0, 2.5],
            ],
          });
          const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.05, 80);
          const geo = new THREE.TorusGeometry(TR, TT, 96, 256);
          const base = Float32Array.from(geo.attributes.position.array as Float32Array);
          const cer = withDissolve(new THREE.MeshPhysicalMaterial({color: '#0e0e10', roughness: 0.42, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25}), 1, '#ffffff');
          const met = withDissolve(new THREE.MeshPhysicalMaterial({color: '#d4d5d8', roughness: 0.24, metalness: 1, anisotropy: 0.85, anisotropyRotation: 0}), -1, '#ffffff');
          const gls = withDissolve(
            new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.03, metalness: 0, transmission: 1, thickness: 0.9, ior: 1.5, dispersion: 0.25, envMapIntensity: 1.2, specularIntensity: 1}),
            1,
            '#ffffff',
          );
          const mCer = new THREE.Mesh(geo, cer.mat);
          const mMet = new THREE.Mesh(geo, met.mat);
          const mGls = new THREE.Mesh(geo, gls.mat);
          const grp = new THREE.Group();
          grp.add(mCer, mMet, mGls);
          scene.add(grp);
          const tex = textTexture();
          const textMat = new THREE.MeshBasicMaterial({map: tex.t, toneMapped: false});
          const text = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 9.6), textMat);
          text.position.set(0, 0.2, -3.2);
          scene.add(text);
          // ink spill: the paper world floods with ink from behind the object, with an organic,
          // slowly moving edge and a thin lit rim — the same language as the material dissolves
          const spillU = {uR: {value: -1}, uTime: {value: 0}};
          const spill = new THREE.Mesh(
            new THREE.PlaneGeometry(40, 40),
            new THREE.ShaderMaterial({
              uniforms: spillU,
              depthWrite: false,
              vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
              fragmentShader: `
                uniform float uR; uniform float uTime; varying vec2 vP;
                float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
                float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
                  return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y); }
                void main(){
                  vec2 q = vP + vec2(0.0, uTime * 0.25);
                  float r = length(vP) + 0.6 * (n(q * 1.1) - 0.5) + 0.25 * (n(q * 3.3 + 4.0) - 0.5) + 0.08 * (n(q * 9.0 - 2.0) - 0.5);
                  float d = r - uR;
                  float aa = fwidth(d) + 0.002;
                  float m = smoothstep(aa, -aa, d);
                  vec3 paper = vec3(0.953, 0.949, 0.933);
                  vec3 ink = vec3(0.039, 0.039, 0.043);
                  float pen = (uR > 0.0) ? 0.16 * smoothstep(0.9, 0.0, d) * step(0.0, d) : 0.0;
                  vec3 c = mix(paper * (1.0 - pen), ink, m);
                  c += vec3(0.8) * smoothstep(0.035, 0.0, abs(d + 0.03)) * m * step(0.0, uR) * (1.0 - smoothstep(6.0, 9.0, uR));
                  gl_FragColor = vec4(c, 1.0);
                }`,
            }),
          );
          spill.position.z = -9;
          scene.add(spill);
          scene.background = new THREE.Color('#0A0A0B');
          return {scene, camera, geo, base, grp, cer, met, gls, mCer, mMet, mGls, textMat, tex, lastA: -1, spillU, spill};
        }}
        update={(s, fr) => {
          const fa = fr; // ThreeLayer already adds frameOffset
          const t = fa / 30;
          s.spillU.uR.value = fa < M.toMetal - 2 ? -1 : mix(1.0, 9.5, ease.p3In(clamp((fa - M.toMetal + 2) / 22)) * 0.55 + ease.p3InOut(clamp((fa - M.toMetal + 2) / 22)) * 0.45);
          s.spillU.uTime.value = t;
          s.spill.visible = fa < M.toGlass + 24;
          // organic breathing of the form
          const a = keys(fa, [[M.perception, 0], [M.perception + 14, 0.09], [M.glass, 0.07], [M.dive - 4, 0]]);
          const pos = s.geo.attributes.position.array as Float32Array;
          for (let i = 0; i < pos.length; i += 3) {
            const k = shapeK(s.base[i], s.base[i + 1], s.base[i + 2], t * 1.2, a);
            pos[i] = s.base[i] * k;
            pos[i + 1] = s.base[i + 1] * k;
            pos[i + 2] = s.base[i + 2] * k;
          }
          s.geo.attributes.position.needsUpdate = true;
          s.geo.computeVertexNormals();
          // turn: face-on → three-quarter → back to face-on for the dive
          s.grp.rotation.x = keys(fa, [[M.perception, 0], [M.perception + 22, 1.05], [M.metal, 0.75], [M.toGlass, 1.2], [M.glass, 0.5], [M.dive, 0]], ease.p3InOut);
          s.grp.rotation.y = keys(fa, [[M.perception, 0], [M.toMetal, 0.9], [M.toGlass, 2.2], [M.glass, 3.0], [M.dive, Math.PI * 2]], ease.p3InOut);
          s.grp.rotation.z = 0.15 * Math.sin(t * 0.9);
          // dissolves: ceramic→metal, metal→glass
          const d1 = mix(-0.25, 1.25, ease.p3InOut(clamp((fa - M.toMetal) / 20)));
          const d2 = mix(-0.25, 1.25, ease.p3InOut(clamp((fa - M.toGlass) / 20)));
          s.cer.u.uT.value = d1;
          s.met.u.uT.value = d1;
          s.met.u.uSide.value = -1;
          s.mMet.visible = fa >= M.toMetal && fa < M.toGlass + 21;
          s.mCer.visible = fa < M.toMetal + 21;
          // metal leaving: keep where field > d2 (side +1); glass arriving: keep where field < d2
          if (fa >= M.toGlass) {
            s.met.u.uSide.value = 1;
            s.met.u.uT.value = d2;
          }
          s.gls.u.uSide.value = -1;
          s.gls.u.uT.value = d2;
          s.mGls.visible = fa >= M.toGlass;
          const ta = prog(fa, M.toGlass + 4, 14) * (1 - prog(fa, M.dive + 2, 8));
          if (Math.abs(ta - s.lastA) > 0.002) {
            drawText(s.tex.c, ta);
            s.tex.t.needsUpdate = true;
            s.lastA = ta;
          }
          s.textMat.visible = fa >= M.toGlass;
          // camera: slow push, then the dive through the hole
          const dive = ease.expoIn(clamp((fa - M.dive) / 12));
          const z = mix(D0 * keys(fa, [[M.perception, 1], [M.toMetal, 0.9], [M.metal, 0.66], [M.toGlass, 0.7], [M.glass, 0.82], [M.dive, 0.9]], ease.sineInOut), -1.5, dive);
          s.camera.position.set(0, 0, z);
          s.camera.lookAt(0, 0, -10);
          (s.camera as THREE.PerspectiveCamera).fov = FOV + dive * 30;
          (s.camera as THREE.PerspectiveCamera).updateProjectionMatrix();
        }}
      />
      <div style={{position: 'absolute', left: 64, top: 1600, color: bgInk > 0.5 ? '#F3F2EE' : '#0A0A0B'}}>
        <Decode key={label} text={labels[label]} start={starts[label] - (M.perception - 4)} x={0} y={0} size={21} family={MONO} color="inherit" tracking={0.2} />
      </div>
    </AbsoluteFill>
  );
};
