import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {ThreeLayer} from '../../../lib/ThreeLayer';
import {clamp, ease, keys, prog, rng} from '../../../lib/ease';
import {MONO, SANS} from '../../../lib/fonts';
import {M} from '../timeline';

/**
 * S01 · DIGITAL AWAKENING — a point of light opens into a line; the line
 * unfolds into a perspective floor, and the camera flies through a corridor
 * of interface frames (wireframes, glass panes, micro-UI). The flight is
 * rendered with a zoom-blur pass proportional to the camera's speed. The
 * title then locks together from eight horizontal slices.
 */
const camZ = (f: number) => keys(f, [[M.fly - 6, 6], [M.flyPeak, -24], [M.title + 6, -57.2], [M.site + 4, -58.6]], ease.p3InOut);

const BLUR_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const BLUR_FRAG = /* glsl */ `
uniform sampler2D tSrc; uniform float uAmt; varying vec2 vUv;
void main(){
  vec2 c = vec2(.5, .5);
  vec2 d = (vUv - c);
  vec4 acc = vec4(0.); float wsum = 0.;
  for (int i = 0; i < 14; i++){
    float t = float(i)/13.;
    float w = 1. - t*.6;
    acc += texture2D(tSrc, c + d*(1. - uAmt*t))*w; wsum += w;
  }
  gl_FragColor = acc/wsum;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const uiTexture = (seed: number) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const x = c.getContext('2d')!;
  const r = rng(seed);
  x.fillStyle = 'rgba(255,255,255,0.06)';
  x.fillRect(0, 0, 512, 320);
  x.strokeStyle = 'rgba(255,255,255,0.5)';
  x.lineWidth = 2;
  x.strokeRect(1, 1, 510, 318);
  x.fillStyle = 'rgba(255,255,255,0.85)';
  x.font = `500 18px ${MONO}`;
  x.fillText(['MODULE', 'INDEX', 'SYSTEM', 'LAYER', 'NODE'][seed % 5] + ` ${String(seed * 37 % 1000).padStart(3, '0')}`, 22, 38);
  for (let i = 0; i < 6; i++) {
    const w = 120 + r() * 300;
    x.fillStyle = `rgba(255,255,255,${0.18 + r() * 0.3})`;
    x.fillRect(22, 70 + i * 34, w, 10);
  }
  x.strokeStyle = 'rgba(255,255,255,0.6)';
  x.beginPath();
  for (let i = 0; i <= 20; i++) {
    const px = 300 + i * 9.5;
    const py = 250 - (Math.sin(i * 0.6 + seed) * 0.5 + 0.5) * 120 * r();
    if (i === 0) x.moveTo(px, py);
    else x.lineTo(px, py);
  }
  x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const Awakening: React.FC = () => {
  const f = useCurrentFrame();
  const dotS = 0.5 + 0.5 * prog(f, M.dot, 4, ease.backOut);
  const line = prog(f, M.line, 12, ease.expoOut);
  const lineFade = 1 - prog(f, M.grid + 2, 10);
  const titleK = prog(f, M.title, 24, ease.p4InOut);
  const slices = 8;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeLayer
        manualRender
        setup={({renderer, width, height}) => {
          const scene = new THREE.Scene();
          scene.background = new THREE.Color('#030304');
          scene.fog = new THREE.Fog('#030304', 8, 46);
          const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 200);
          const r = rng(77);
          // floor grid, revealed from the horizon toward the viewer
          const gl: number[] = [];
          for (let i = -30; i <= 30; i++) gl.push(i * 0.9, -1.7, 8, i * 0.9, -1.7, -90);
          for (let k = 0; k < 110; k++) gl.push(-27, -1.7, 8 - k * 0.9, 27, -1.7, 8 - k * 0.9);
          const gridGeo = new THREE.BufferGeometry();
          gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3));
          const gridMat = new THREE.LineBasicMaterial({color: '#8E9093', transparent: true, opacity: 0});
          scene.add(new THREE.LineSegments(gridGeo, gridMat));
          // corridor of interface frames
          const frames = new THREE.Group();
          const paneMats: THREE.MeshBasicMaterial[] = [];
          const lineMat = new THREE.LineBasicMaterial({color: '#F3F2EE', transparent: true, opacity: 0.85});
          const sizes = [[1.6, 1.0], [0.9, 1.6], [2.6, 0.36], [0.55, 0.55], [1.3, 1.3], [2.0, 1.2], [0.7, 1.0]];
          for (let i = 0; i < 34; i++) {
            const [w, h] = sizes[Math.floor(r() * sizes.length)];
            const a = i * 2.39996;
            const rad = 1.1 + r() * 1.6;
            const z = -3 - i * 1.62;
            const pts = [-w / 2, -h / 2, w / 2, -h / 2, w / 2, h / 2, -w / 2, h / 2];
            const seg: number[] = [];
            for (let k = 0; k < 4; k++) {
              const j = (k + 1) % 4;
              seg.push(pts[k * 2], pts[k * 2 + 1], 0, pts[j * 2], pts[j * 2 + 1], 0);
            }
            if (r() > 0.4) for (let q = 1; q < 4; q++) seg.push(-w / 2 + 0.12, h / 2 - q * 0.16, 0, -w / 2 + 0.12 + w * (0.25 + r() * 0.5), h / 2 - q * 0.16, 0);
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
            const ls = new THREE.LineSegments(g, lineMat);
            ls.position.set(Math.cos(a) * rad, Math.sin(a) * rad * 0.9, z);
            ls.rotation.z = (r() - 0.5) * 0.25;
            frames.add(ls);
            if (r() > 0.55) {
              const pm = new THREE.MeshBasicMaterial({map: uiTexture(i), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false});
              paneMats.push(pm);
              const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), pm);
              pane.position.copy(ls.position);
              pane.rotation.z = ls.rotation.z;
              frames.add(pane);
            }
          }
          // the frame that will hold the title (screen-shaped)
          const fw = 2.35;
          const fh = fw * (1920 / 1080);
          const tf: number[] = [-fw / 2, -fh / 2, 0, fw / 2, -fh / 2, 0, fw / 2, -fh / 2, 0, fw / 2, fh / 2, 0, fw / 2, fh / 2, 0, -fw / 2, fh / 2, 0, -fw / 2, fh / 2, 0, -fw / 2, -fh / 2, 0];
          const tg = new THREE.BufferGeometry();
          tg.setAttribute('position', new THREE.Float32BufferAttribute(tf, 3));
          const titleFrame = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({color: '#F3F2EE', transparent: true, opacity: 0.9}));
          titleFrame.position.set(0, 0, -62);
          scene.add(frames, titleFrame);
          // zoom-blur post pass
          const rt = new THREE.WebGLRenderTarget(width, height, {samples: 0});
          const post = new THREE.Scene();
          const quad = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 2),
            new THREE.ShaderMaterial({vertexShader: BLUR_VERT, fragmentShader: BLUR_FRAG, uniforms: {tSrc: {value: rt.texture}, uAmt: {value: 0}}, depthTest: false}),
          );
          post.add(quad);
          const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
          return {scene, camera, gridMat, lineMat, paneMats, frames, renderer, rt, post, quad, postCam};
        }}
        update={(s, fr) => {
          const z = camZ(fr);
          const v = Math.abs(camZ(fr) - camZ(fr - 1));
          s.camera.position.set(Math.sin(fr * 0.03) * 0.15, 0.05, z);
          s.camera.lookAt(0, 0.02, z - 10);
          s.camera.rotation.z = keys(fr, [[M.fly, 0], [M.flyPeak, 0.12], [M.title, 0]], ease.sineInOut);
          s.gridMat.opacity = 0.55 * prog(fr, M.grid, 14) * (1 - prog(fr, M.flyPeak, 20));
          s.lineMat.opacity = 0.85 * prog(fr, M.fly - 4, 10) * (1 - 0.7 * prog(fr, M.title + 6, 12));
          for (const pm of s.paneMats) pm.opacity = 0.95 * prog(fr, M.fly - 2, 10) * (1 - prog(fr, M.title, 10));
          // draw the scene into the target, then the blurred quad to screen
          s.renderer.setRenderTarget(s.rt);
          s.renderer.render(s.scene, s.camera);
          s.renderer.setRenderTarget(null);
          (s.quad.material as THREE.ShaderMaterial).uniforms.uAmt.value = Math.min(0.22, v * 0.05);
          s.renderer.render(s.post, s.postCam);
        }}
      />
      {/* point → line of light */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 540 * line - 4 * (1 - line),
          top: 959,
          width: 1080 * line + 8 * (1 - line),
          height: 2,
          background: '#fff',
          borderRadius: 2,
          transform: `scaleY(${1 + 3 * (1 - line)})`,
          boxShadow: '0 0 16px rgba(255,255,255,.6)',
          opacity: lineFade,
        }}
      />
      <div style={{position: 'absolute', left: 540 - 5, top: 955, width: 10, height: 10, borderRadius: 5, background: '#fff', transform: `scale(${dotS})`, opacity: 1 - line, boxShadow: '0 0 20px #fff'}} />
      {/* title: eight slices lock into one word */}
      {f >= M.title - 2 &&
        (['BEYOND', 'DIGITAL.'] as const).map((word, wi) =>
          Array.from({length: slices}, (_, i) => {
            const sp = ease.p4InOut(clamp((f - M.title - wi * 3 - (i % 4) * 1.2) / 16));
            const dir = (i + wi) % 2 === 0 ? 1 : -1;
            const off = (1 - sp) * dir * (220 + (i * 53) % 160);
            const top = 760 + wi * 230;
            const y0 = (i / slices) * 100;
            const y1 = 100 - ((i + 1) / slices) * 100;
            return (
              <div
                key={`${wi}-${i}`}
                style={{
                  position: 'absolute',
                  left: 0,
                  top,
                  width: 1080,
                  height: 230,
                  clipPath: `inset(${y0}% 0 ${y1}% 0)`,
                  transform: `translateX(${off}px)`,
                  opacity: clamp(sp * 3),
                  textAlign: 'center',
                  fontFamily: SANS,
                  fontWeight: 700,
                  fontSize: 212,
                  lineHeight: '230px',
                  letterSpacing: '-0.045em',
                  fontVariationSettings: `'wdth' ${75 + 25 * titleK}`,
                  color: '#F3F2EE',
                  filter: sp < 0.98 ? `blur(${(1 - sp) * 4}px)` : undefined,
                }}
              >
                {word}
              </div>
            );
          }),
        )}
    </AbsoluteFill>
  );
};
