import * as THREE from "three";
import { artwork, fabric, marble, oakFloor, rugTexture, stoneTile, walnut } from "./textures";

/**
 * Materiales del interior conceptual. Todos comparten el uniforme `clay`:
 * 1 = maqueta blanca de estudio (V1 00:03), 0 = materiales completos (V1 00:06).
 */
export interface ClayUniform {
  value: number;
}

const CLAY = "vec3(0.905, 0.895, 0.875)";

export function withClay<T extends THREE.Material>(m: T, clay: ClayUniform, keep = false): T {
  if (keep) return m;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uClay = clay;
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform float uClay;\nvoid main() {")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, ${CLAY}, uClay);`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance *= (1.0 - uClay);");
  };
  m.customProgramCacheKey = () => "clay";
  return m;
}

export class InteriorMaterials {
  /** Debe declararse antes que los materiales: los inicializadores corren en orden. */
  readonly clay: ClayUniform = { value: 0 };
  readonly list: THREE.Material[] = [];

  private make<T extends THREE.Material>(m: T, keep = false) {
    this.list.push(withClay(m, this.clay, keep));
    return m;
  }

  private std(params: THREE.MeshStandardMaterialParameters, keep = false) {
    return this.make(new THREE.MeshStandardMaterial(params), keep);
  }

  /** Repetición de texturas por metro se resuelve en la geometría (UV en metros). */
  floorWood = this.std({ map: scaled(oakFloor(), 0.5), roughness: 0.55, metalness: 0 });
  floorStone = this.std({ map: scaled(stoneTile("light"), 0.42), roughness: 0.35 });
  floorDeck = this.std({ map: scaled(stoneTile("warm"), 0.5), roughness: 0.7 });
  wall = this.std({ color: "#efebe4", roughness: 0.92 });
  wallBath = this.std({ map: scaled(stoneTile("light"), 0.45), roughness: 0.4 });
  ceiling = this.std({ color: "#f4f1ec", roughness: 0.95, emissive: new THREE.Color("#f3ece2"), emissiveIntensity: 0.32 });
  frame = this.std({ color: "#3a332c", roughness: 0.45, metalness: 0.6 });
  glass = this.make(
    new THREE.MeshStandardMaterial({ color: "#c9d6dc", roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 1.6 }),
    true,
  );
  railing = this.make(
    new THREE.MeshStandardMaterial({ color: "#c7d3d8", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }),
    true,
  );
  doorLeaf = this.std({ color: "#e6e0d6", roughness: 0.6 });
  doorEntry = this.std({ map: walnut(), roughness: 0.5 });
  fabricWhite = this.std({ map: fabric("#e7e1d6", 1), roughness: 0.95 });
  fabricSand = this.std({ map: fabric("#cdbfa9", 2), roughness: 0.95 });
  fabricAccent = this.std({ map: fabric("#b5562f", 3), roughness: 0.92 });
  fabricOchre = this.std({ map: fabric("#c99a4f", 4), roughness: 0.92 });
  fabricGraphite = this.std({ map: fabric("#5b5650", 5), roughness: 0.95 });
  linen = this.std({ map: fabric("#f1ede6", 6), roughness: 0.95 });
  rugWarm = this.std({ map: rugTexture("warm"), roughness: 1 });
  rugLight = this.std({ map: rugTexture("light"), roughness: 1 });
  walnut = this.std({ map: walnut(), roughness: 0.45 });
  oak = this.std({ map: oakFloor(), roughness: 0.5 });
  lacquer = this.std({ color: "#e9e4dc", roughness: 0.35 });
  lacquerDark = this.std({ color: "#3b3631", roughness: 0.4 });
  marble = this.std({ map: marble(), roughness: 0.2 });
  travertine = this.std({ map: scaled(stoneTile("warm"), 1), roughness: 0.5 });
  metalDark = this.std({ color: "#2a2724", roughness: 0.35, metalness: 0.8 });
  brass = this.std({ color: "#b08d57", roughness: 0.3, metalness: 1 });
  ceramic = this.std({ color: "#f7f6f3", roughness: 0.15 });
  chrome = this.std({ color: "#d9d9d9", roughness: 0.12, metalness: 1 });
  mirror = this.std({ color: "#cfd6da", roughness: 0.02, metalness: 1, envMapIntensity: 1.4 });
  leaf = this.std({ color: "#4f6b3e", roughness: 0.8, flatShading: true });
  leafDark = this.std({ color: "#3a5530", roughness: 0.8, flatShading: true });
  pot = this.std({ color: "#c9bfb1", roughness: 0.85 });
  soil = this.std({ color: "#3a2c22", roughness: 1 });
  lampShade = this.std({ color: "#f3e6cf", roughness: 0.9, emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: 0.5 });
  spot = this.std({ color: "#ffffff", emissive: new THREE.Color("#fff1d8"), emissiveIntensity: 1.2 });
  art = (variant: string) => this.std({ map: artwork(variant), roughness: 0.85 });
}

function scaled(t: THREE.Texture, perMeter: number) {
  const c = t.clone();
  c.needsUpdate = true;
  c.repeat.set(perMeter, perMeter);
  return c;
}
