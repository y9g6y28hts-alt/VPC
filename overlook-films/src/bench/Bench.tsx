import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {GLLayer} from '../lib/GLLayer';
import {ThreeLayer} from '../lib/ThreeLayer';
import {SANS} from '../lib/fonts';

const SILK = `
float H(vec2 p, float t){ return fbm(p*1.2 + vec2(t*.1, 0.)); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uRes)/uRes.y*3.;
  float e = .004;
  float h = H(p,uTime), hx = H(p+vec2(e,0),uTime), hy = H(p+vec2(0,e),uTime);
  vec3 n = normalize(vec3(-(hx-h)/e*.25, -(hy-h)/e*.25, 1.));
  vec3 L = normalize(vec3(-.4,.6,.7));
  float d = max(dot(n,L),0.);
  float s = pow(max(dot(reflect(-L,n), vec3(0,0,1)),0.), 40.);
  outColor = vec4(toSRGB(vec3(.05)+d*.4+s*.8),1.);
}`;

export const BenchSilk: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <GLLayer frag={SILK} />
  </AbsoluteFill>
);

export const BenchThree: React.FC<{transmission: boolean}> = ({transmission}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <ThreeLayer
      setup={({renderer, width, height}) => {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#0a0a0b');
        const pm = new THREE.PMREMGenerator(renderer);
        scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
        const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
        camera.position.set(0, 0, 9);
        const metal = new THREE.MeshPhysicalMaterial({color: '#d9dadc', metalness: 1, roughness: 0.28, clearcoat: 0.3});
        const group = new THREE.Group();
        for (let i = 0; i < 5; i++) {
          const m = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.32, 2.2, 4, 0.05), metal);
          m.position.y = (i - 2) * 0.6;
          group.add(m);
        }
        scene.add(group);
        if (transmission) {
          const glass = new THREE.Mesh(
            new THREE.SphereGeometry(0.9, 96, 64),
            new THREE.MeshPhysicalMaterial({color: '#ffffff', metalness: 0, roughness: 0.05, transmission: 1, thickness: 1.2, ior: 1.45}),
          );
          glass.position.set(0.6, 0.4, 2);
          scene.add(glass);
        }
        return {scene, camera, group};
      }}
      update={(s, f) => {
        s.group.rotation.y = f * 0.02;
        s.group.rotation.x = 0.4;
      }}
    />
    <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', color: 'white', fontFamily: SANS, fontSize: 120, fontWeight: 600, fontStretch: '80%'}}>OVERLOOK</div>
  </AbsoluteFill>
);
