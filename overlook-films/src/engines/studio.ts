import * as THREE from 'three';

export type StudioOpts = {
  /** colour of the room walls (sRGB hex) */
  wall?: string;
  /** colour of the floor/ground half */
  ground?: string;
  /** softboxes: [x, y, z, width, height, intensity] in a 10-unit room */
  boxes?: Array<[number, number, number, number, number, number]>;
};

/**
 * A photographic studio rendered into a prefiltered environment map: long
 * softboxes give chrome and brushed metal their elegant streak reflections,
 * and the dark walls keep contrast (pure white rooms make chrome look flat).
 */
export const studioEnv = (renderer: THREE.WebGLRenderer, opts: StudioOpts = {}): THREE.Texture => {
  const {
    wall = '#1a1a1c',
    ground = '#0c0c0d',
    boxes = [
      [0, 4.6, 0, 7, 2.2, 7],
      [-4.6, 1.2, 1.5, 1.1, 6.5, 9],
      [4.6, 0.6, -1.5, 0.8, 5.5, 5],
      [0, 1.0, -4.8, 6, 1.0, 3],
    ],
  } = opts;
  const scene = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.SphereGeometry(10, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {uWall: {value: new THREE.Color(wall)}, uGround: {value: new THREE.Color(ground)}},
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'uniform vec3 uWall; uniform vec3 uGround; varying vec3 vP; void main(){ float y = normalize(vP).y; vec3 c = mix(uGround, uWall, smoothstep(-.25,.35,y)); gl_FragColor = vec4(c,1.); }',
    }),
  );
  scene.add(room);
  for (const [x, y, z, w, h, k] of boxes) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({color: new THREE.Color(k, k, k), side: THREE.DoubleSide}),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(scene, 0.02).texture;
  pm.dispose();
  return tex;
};

/** Brushed-metal roughness streaks, generated procedurally (seeded). */
export const brushedTexture = (seed = 7, size = 512): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgb(128,128,128)';
  ctx.fillRect(0, 0, size, size);
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 2600; i++) {
    const y = rnd() * size;
    const v = Math.floor(100 + rnd() * 70);
    ctx.strokeStyle = `rgba(${v},${v},${v},${0.25 + rnd() * 0.35})`;
    ctx.lineWidth = 0.5 + rnd() * 1.2;
    ctx.beginPath();
    const x0 = rnd() * size;
    ctx.moveTo(x0 - size * 0.6, y);
    ctx.lineTo(x0 + size * 0.6, y + (rnd() - 0.5) * 2);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
