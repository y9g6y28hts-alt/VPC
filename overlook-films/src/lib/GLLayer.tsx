import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {GLSL_COMMON} from './glsl';

export type UniformValue = number | number[];
export type TexSource = HTMLCanvasElement | HTMLImageElement | null;

type Props = {
  /** Body of a GLSL ES 3.00 fragment shader; it must define main(). */
  frag: string;
  uniforms?: (frame: number, t: number) => Record<string, UniformValue>;
  /** Canvases/images bound as sampler2D uniforms (uploaded once, or every frame when dynamic). */
  textures?: Record<string, TexSource>;
  dynamicTextures?: boolean;
  /** Internal resolution factor (1 = 1080×1920). */
  scale?: number;
  transparent?: boolean;
  style?: React.CSSProperties;
  /** Frame offset added to the local frame (for scenes whose clock starts before mount). */
  frameOffset?: number;
};

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.,1.); }`;

const compile = (gl: WebGL2RenderingContext, type: number, src: string) => {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    const numbered = src
      .split('\n')
      .map((l, i) => `${i + 1}: ${l}`)
      .join('\n');
    throw new Error(`Shader compile error: ${log}\n${numbered}`);
  }
  return s;
};

type State = {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  locs: Map<string, WebGLUniformLocation | null>;
  texs: Map<string, {tex: WebGLTexture; unit: number; src: TexSource}>;
};

/**
 * A full-frame GLSL layer drawn synchronously for each frame, so Remotion
 * captures exactly the image for that frame (no requestAnimationFrame).
 */
export const GLLayer: React.FC<Props> = ({
  frag,
  uniforms,
  textures,
  dynamicTextures = false,
  scale = 1,
  transparent = false,
  style,
  frameOffset = 0,
}) => {
  const frame = useCurrentFrame() + frameOffset;
  const {width, height, fps} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<State | null>(null);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);

  useLayoutEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl2', {
      preserveDrawingBuffer: true,
      premultipliedAlpha: true,
      alpha: transparent,
      antialias: false,
    })!;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(
      prog,
      compile(
        gl,
        gl.FRAGMENT_SHADER,
        `#version 300 es\nprecision highp float;\nuniform vec2 uRes;\nuniform float uTime;\nuniform float uFrame;\nin vec2 vUv;\nout vec4 outColor;\n${GLSL_COMMON}\n${frag}`,
      ),
    );
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    st.current = {gl, prog, locs: new Map(), texs: new Map()};
    return () => {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      st.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frag]);

  useLayoutEffect(() => {
    const s = st.current;
    if (!s) return;
    const {gl, prog, locs, texs} = s;
    const loc = (n: string) => {
      if (!locs.has(n)) locs.set(n, gl.getUniformLocation(prog, n));
      return locs.get(n)!;
    };
    gl.viewport(0, 0, w, h);
    gl.useProgram(prog);
    const t = frame / fps;
    gl.uniform2f(loc('uRes'), w, h);
    gl.uniform1f(loc('uTime'), t);
    gl.uniform1f(loc('uFrame'), frame);
    if (textures) {
      let unit = 0;
      for (const [name, src] of Object.entries(textures)) {
        let e = texs.get(name);
        if (!e) {
          const tex = gl.createTexture()!;
          e = {tex, unit, src: null};
          texs.set(name, e);
        }
        gl.activeTexture(gl.TEXTURE0 + e.unit);
        gl.bindTexture(gl.TEXTURE_2D, e.tex);
        if (src && (dynamicTextures || e.src !== src)) {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          e.src = src;
        }
        gl.uniform1i(loc(name), e.unit);
        unit++;
      }
    }
    if (uniforms) {
      for (const [n, v] of Object.entries(uniforms(frame, t))) {
        const l = loc(n);
        if (l === null) continue;
        if (typeof v === 'number') gl.uniform1f(l, v);
        else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
        else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
        else if (v.length === 4) gl.uniform4f(l, v[0], v[1], v[2], v[3]);
        else gl.uniform1fv(l, v);
      }
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', ...style}}
    />
  );
};
