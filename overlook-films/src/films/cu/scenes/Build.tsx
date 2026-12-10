import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {GLLayer} from '../../../lib/GLLayer';
import {brushedTexture, studioEnv} from '../../../engines/studio';
import {clamp, ease, keys, prog} from '../../../lib/ease';
import {MONO} from '../../../lib/fonts';
import {Rise} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S07 · WE BUILD — five slabs of brushed aluminium rise into a single
 * monolith under a top light. Each landing is a mechanical, metallic beat.
 * Then the camera tilts up the tower and keeps climbing into S08.
 */
const LANDS = [M.slab1, M.slab2, M.slab3, M.slab4, M.slab5];

const SHAFT = /* glsl */ `
uniform float uK;
void main(){
  vec2 uv = gl_FragCoord.xy/uRes;
  vec2 p = vec2((uv.x-.5)*uRes.x/uRes.y, uv.y);
  // a soft cone of light from above, slightly raking
  float x = p.x + (1.-p.y)*.06;
  float w = mix(.05, .36, 1.-p.y);
  float cone = exp(-x*x/(w*w)) * smoothstep(-.1, .9, p.y);
  float n = fbm3(vec2(x*6., p.y*2. - uTime*.25))*.5+.5;
  float beam = cone*(.55 + .45*n);
  // drifting dust, lit only inside the beam
  float dust = 0.;
  for (int i=0;i<3;i++){
    float sc = 90. + float(i)*70.;
    vec2 q = p*sc + vec2(0., uTime*(4.+float(i)*2.));
    vec2 id = floor(q); vec2 fr = fract(q) - .5;
    vec2 o = hash22(id) - .5;
    float h = hash12(id + 3.1);
    float d = length(fr - o*.7);
    dust += smoothstep(.06, .0, d) * step(.86, h);
  }
  float a = (beam*.22 + dust*cone*.5)*uK;
  outColor = vec4(vec3(a), a);
}`;

export const Build: React.FC = () => {
  const lf = useCurrentFrame();
  const f = lf + M.build;
  const tilt = ease.expoIn(clamp((f - M.tilt) / 14));
  const textOut = prog(f, M.tilt, 8, ease.p3In);

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 42%, #202024 0%, #111113 55%, #070708 100%)'}}>
      <ThreeLayer
        transparent
        setup={({renderer, width, height}) => {
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          const scene = new THREE.Scene();
          scene.environment = studioEnv(renderer);
          const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 80);
          const rough = brushedTexture(11);
          rough.repeat.set(1, 1);
          const mat = new THREE.MeshPhysicalMaterial({
            color: '#cfd1d4',
            metalness: 1,
            roughness: 0.42,
            roughnessMap: rough,
            anisotropy: 0.9,
            envMapIntensity: 1.05,
          });
          const edge = new THREE.MeshPhysicalMaterial({color: '#e6e7e9', metalness: 1, roughness: 0.18});
          const slabs: THREE.Mesh[] = [];
          for (let i = 0; i < 5; i++) {
            const m = new THREE.Mesh(new RoundedBoxGeometry(1.46, 0.26, 1.46, 5, 0.035), i === 4 ? edge : mat);
            m.castShadow = true;
            m.receiveShadow = true;
            scene.add(m);
            slabs.push(m);
          }
          const key = new THREE.SpotLight('#ffffff', 60, 20, 0.42, 0.85, 1.6);
          key.position.set(-0.6, 6.5, 1.4);
          key.target.position.set(0, 0, 0);
          key.castShadow = true;
          key.shadow.mapSize.set(1024, 1024);
          key.shadow.radius = 6;
          key.shadow.bias = -0.0004;
          scene.add(key, key.target);
          const rim = new THREE.DirectionalLight('#dfe6ff', 0.6);
          rim.position.set(4, 1, -3);
          scene.add(rim);
          return {scene, camera, slabs};
        }}
        update={(s, frame) => {
          const fa = frame + M.build;
          s.slabs.forEach((m, i) => {
            const land = LANDS[i];
            const p = ease.p3Out(clamp((fa - (land - 10)) / 10));
            const yFinal = -0.86 + i * 0.36;
            m.position.y = yFinal - (1 - p) * 4.2;
            m.rotation.y = 0.62 + (i % 2 ? 0.5 : -0.4) * (1 - ease.expoOut(clamp((fa - land + 4) / 18))) + fa * 0.002;
            m.visible = fa >= land - 10;
          });
          const tl = ease.expoIn(clamp((fa - M.tilt) / 14));
          const drift = (fa - M.build) / 60;
          const cy = 1.7 + drift * 0.25 + tl * 7.5;
          s.camera.position.set(0.0, cy, 8.6);
          s.camera.lookAt(0, 0.1 + drift * 0.18 + tl * 9.5, 0);
        }}
      />
      <GLLayer frag={SHAFT} transparent uniforms={() => ({uK: 1 - tilt})} scale={0.5} style={{mixBlendMode: 'screen'}} />
      <div style={{opacity: 1 - textOut, transform: `translateY(${-textOut * 160}px)`}}>
        <div style={{position: 'absolute', left: 72, top: 318, fontFamily: MONO, fontSize: 26, letterSpacing: '0.14em', color: '#F3F2EE', opacity: prog(f, M.build, 6)}}>
          WE —
        </div>
        <Rise text="BUILD." start={M.buildWord - M.build} x={60} y={352} size={214} wdth={[76, 100]} color="#F3F2EE" />
      </div>
    </AbsoluteFill>
  );
};
