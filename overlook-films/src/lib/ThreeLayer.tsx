import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

export type ThreeCtx = {
  renderer: THREE.WebGLRenderer;
  width: number;
  height: number;
};

export type ThreeScene<S> = {
  setup: (ctx: ThreeCtx) => S & {scene: THREE.Scene; camera: THREE.Camera};
  update: (s: S & {scene: THREE.Scene; camera: THREE.Camera}, frame: number, t: number, ctx: ThreeCtx) => void;
  dispose?: (s: S) => void;
};

type Props<S> = ThreeScene<S> & {
  scale?: number;
  transparent?: boolean;
  antialias?: boolean;
  style?: React.CSSProperties;
  frameOffset?: number;
  exposure?: number;
  /** update() draws the frame itself (multi-pass / post effects) */
  manualRender?: boolean;
};

/**
 * Imperative Three.js layer: the scene is built once on mount and rendered
 * synchronously for every frame (frame-driven, no animation loop), which keeps
 * the render deterministic and lets each scene own its cameras and materials.
 */
export function ThreeLayer<S>({
  setup,
  update,
  dispose,
  scale = 1,
  transparent = false,
  antialias = true,
  style,
  frameOffset = 0,
  exposure = 1,
  manualRender = false,
}: Props<S>) {
  const frame = useCurrentFrame() + frameOffset;
  const {width, height, fps} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ctx: ThreeCtx; s: ReturnType<ThreeScene<S>['setup']>} | null>(null);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);

  useLayoutEffect(() => {
    const renderer = new THREE.WebGLRenderer({
      canvas: ref.current!,
      antialias,
      alpha: transparent,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    if (transparent) renderer.setClearColor(0x000000, 0);
    const ctx = {renderer, width: w, height: h};
    st.current = {ctx, s: setup(ctx)};
    return () => {
      if (st.current && dispose) dispose(st.current.s);
      renderer.dispose();
      renderer.forceContextLoss();
      st.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const c = st.current;
    if (!c) return;
    update(c.s, frame, frame / fps, c.ctx);
    if (!manualRender) c.ctx.renderer.render(c.s.scene, c.s.camera);
  });

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', ...style}}
    />
  );
}
