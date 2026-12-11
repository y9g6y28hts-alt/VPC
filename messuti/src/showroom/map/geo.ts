import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Cartografía regional (Natural Earth, dominio público) proyectada en el servidor a trazados SVG.
 * Proyección Mercator; 1 unidad ≈ 1/1000 del ancho del recorte.
 */
/**
 * Coordenadas de referencia del centro urbano (Wikipedia / GeoNames) para las ciudades donde el punto de
 * Natural Earth está desplazado. Son centros de ciudad, no la ubicación de MESSUTI ONE.
 */
const CITY_REF: Record<string, { lon: number; lat: number }> = {
  Encarnación: { lat: -27.3333, lon: -55.8667 },
  Posadas: { lat: -27.3675, lon: -55.8964 },
};

const BBOX = { w: -58.6, e: -53.4, s: -29.2, n: -24.6 };
const K = 1000 / ((BBOX.e - BBOX.w) * (Math.PI / 180));
const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
export const project = (lon: number, lat: number) => ({
  x: (lon - BBOX.w) * (Math.PI / 180) * K,
  y: (mercY(BBOX.n) - mercY(lat)) * K,
});
export const MAP_SIZE = { w: 1000, h: Math.round(project(BBOX.e, BBOX.s).y) };

type Pos = number[];
type Geom =
  | { type: "Point"; coordinates: Pos }
  | { type: "LineString"; coordinates: Pos[] }
  | { type: "MultiLineString"; coordinates: Pos[][] }
  | { type: "Polygon"; coordinates: Pos[][] }
  | { type: "MultiPolygon"; coordinates: Pos[][][] };
interface Feature {
  properties: Record<string, string | number | null>;
  geometry: Geom;
}

const ring = (pts: Pos[], close: boolean) =>
  pts
    .map((p, i) => {
      const q = project(p[0]!, p[1]!);
      return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    })
    .join("") + (close ? "Z" : "");

function toPath(g: Geom): string {
  switch (g.type) {
    case "LineString":
      return ring(g.coordinates, false);
    case "MultiLineString":
      return g.coordinates.map((l) => ring(l, false)).join("");
    case "Polygon":
      return g.coordinates.map((r) => ring(r, true)).join("");
    case "MultiPolygon":
      return g.coordinates.flatMap((p) => p.map((r) => ring(r, true))).join("");
    default:
      return "";
  }
}

const haversine = (a: { lon: number; lat: number }, b: { lon: number; lat: number }) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

function bounds(d: string) {
  const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (let i = 0; i < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i]!);
    x1 = Math.max(x1, nums[i]!);
    y0 = Math.min(y0, nums[i + 1]!);
    y1 = Math.max(y1, nums[i + 1]!);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export interface MapData {
  size: { w: number; h: number };
  countries: { id: string; name: string; d: string }[];
  provinces: { name: string; country: string; d: string; focus: boolean }[];
  water: { d: string; kind: "lake" | "river"; rank: number; wide: boolean }[];
  roads: string;
  places: { name: string; x: number; y: number; rank: number; country: string }[];
  city: { name: string; x: number; y: number; lon: number; lat: number };
  views: { country: { x: number; y: number; w: number; h: number }; region: { x: number; y: number; w: number; h: number }; city: { x: number; y: number; w: number; h: number } };
  distances: { name: string; km: number }[];
}

let cache: MapData | null = null;

export function mapData(): MapData {
  if (cache) return cache;
  const file = path.join(process.cwd(), "public/geo/region-itapua.json");
  const fc = JSON.parse(readFileSync(file, "utf8")) as { features: Feature[] };
  const by = (layer: string) => fc.features.filter((f) => f.properties.layer === layer);

  const countries = by("country").map((f) => ({ id: String(f.properties.ADM0_A3), name: String(f.properties.NAME_ES), d: toPath(f.geometry) }));
  const provinces = by("province").map((f) => ({
    name: String(f.properties.name),
    country: String(f.properties.adm0_a3),
    d: toPath(f.geometry),
    focus: f.properties.name === "Itapúa" && f.properties.adm0_a3 === "PRY",
  }));
  const water = [
    ...by("lake").map((f) => ({ d: toPath(f.geometry), kind: "lake" as const, rank: 0, wide: false })),
    ...by("river").map((f) => ({ d: toPath(f.geometry), kind: "river" as const, rank: Number(f.properties.scalerank ?? 8), wide: f.properties.name === "Paraná" })),
  ];
  const roads = by("road")
    .map((f) => toPath(f.geometry))
    .join("");
  const rawPlaces = by("place").map((f) => {
    const g = f.geometry as { coordinates: Pos };
    const [lon, lat] = g.coordinates as [number, number];
    const name = String(f.properties.name);
    const ref = CITY_REF[name];
    return { name, lon: ref?.lon ?? lon, lat: ref?.lat ?? lat, pop: Number(f.properties.pop_max ?? 0), country: String(f.properties.adm0_a3) };
  });
  const enc = rawPlaces.find((p) => p.name === "Encarnación")!;
  const encP = project(enc.lon, enc.lat);
  const places = rawPlaces
    .filter((p) => p.name !== "Encarnación")
    .map((p) => ({ name: p.name, ...project(p.lon, p.lat), rank: p.pop > 300000 ? 1 : p.pop > 60000 ? 2 : 3, country: p.country }));

  const pry = countries.find((c) => c.id === "PRY")!;
  const ita = provinces.find((p) => p.focus)!;
  const pad = (b: { x: number; y: number; w: number; h: number }, k: number) => ({ x: b.x - b.w * k, y: b.y - b.h * k, w: b.w * (1 + 2 * k), h: b.h * (1 + 2 * k) });
  const cityW = 110;
  const views = {
    country: { x: 0, y: 0, w: MAP_SIZE.w, h: MAP_SIZE.h },
    region: pad(bounds(ita.d), 0.12),
    city: { x: encP.x - cityW / 2, y: encP.y - cityW * 0.4, w: cityW, h: cityW * 0.8 },
  };
  void pry;
  const distances = ["Posadas", "Ciudad del Este", "Asunción"].flatMap((name) => {
    const p = rawPlaces.find((x) => x.name === name);
    return p ? [{ name, km: Math.round(haversine(enc, p)) }] : [];
  });

  cache = { size: MAP_SIZE, countries, provinces, water, roads, places, city: { name: enc.name, x: encP.x, y: encP.y, lon: enc.lon, lat: enc.lat }, views, distances };
  return cache;
}
