import { describe, expect, it } from "vitest";
import { confirmed, demo, pending, type CatalogUnit } from "../src/data/types";
import { countByStatus, countByTypology, filterOptions, filterUnits, filtersFromSearch, filtersToSearch } from "../src/data/units";
import { catalog, levelFromSlug, levelSlug } from "../src/content/messuti-one";
import { conceptUnits, typologyA, typologyC, typologyWalls } from "../src/concept/model";
import { negotiateLocale } from "../src/i18n/config";

const S = "test";
const unit = (code: string, level: number, typ: "A" | "C" | null, status: "disponible" | "vendida" | null, prov: "confirmado" | "demo" = "confirmado"): CatalogUnit => ({
  code,
  level,
  letter: "A",
  typology: typ ?? "A",
  typologyName: typ ? confirmed(`Tipo ${typ}`, S) : pending(),
  bedrooms: pending(),
  bathrooms: pending(),
  areaTotal: pending(),
  areaCovered: pending(),
  areaSemiCovered: pending(),
  areaUncovered: pending(),
  orientation: pending(),
  status: status ? (prov === "demo" ? demo(status) : confirmed(status, S)) : pending(),
  price: pending(),
  priceAuthorized: false,
});

const units = [unit("01A", 1, "A", "disponible"), unit("01B", 1, "C", "vendida"), unit("02A", 2, "A", "disponible"), unit("02B", 2, null, null)];

describe("unidades", () => {
  it("filtra por nivel, tipología y estado combinados", () => {
    expect(filterUnits(units, { levels: [2], typologies: [], letters: [], statuses: [] }).map((u) => u.code)).toEqual(["02A", "02B"]);
    expect(filterUnits(units, { levels: [], typologies: ["A"], letters: [], statuses: ["disponible"] }).map((u) => u.code)).toEqual(["01A", "02A"]);
  });
  it("no usa datos pendientes en filtros ni contadores", () => {
    expect(filterUnits(units, { levels: [], typologies: [], letters: [], statuses: ["disponible"] }).map((u) => u.code)).not.toContain("02B");
    expect(countByTypology(units)).toEqual([
      { typology: "A", total: 2, available: 2 },
      { typology: "C", total: 1, available: 0 },
    ]);
    expect(countByStatus(units)).toEqual({ disponible: 2, reservada: 0, vendida: 1 });
  });
  it("deriva las opciones de filtro de los datos", () => {
    expect(filterOptions(units)).toEqual({ levels: [1, 2], typologies: ["A", "C"], letters: ["A"], statuses: ["disponible", "vendida"] });
  });
  it("serializa los filtros en la URL ida y vuelta", () => {
    const f = { levels: [1, 7], typologies: ["A" as const], letters: ["B" as const], statuses: ["disponible" as const] };
    const q = filtersToSearch(f);
    expect(filtersFromSearch(Object.fromEntries(new URLSearchParams(q.slice(1))))).toEqual(f);
    expect(filtersFromSearch({ estado: "inventado", nivel: "x,3" })).toEqual({ levels: [3], typologies: [], letters: [], statuses: [] });
  });
});

describe("catálogo", () => {
  it("sin datos oficiales usa el modelo conceptual en modo demostración", () => {
    const c = catalog();
    expect(c.mode).toBe("demo");
    expect(c.units).toHaveLength(conceptUnits.length);
    for (const u of c.units) {
      expect(u.status.provenance).toBe("demo");
      expect(u.typologyName.provenance).toBe("ilustrativo");
      // nunca se inventan medidas, precio ni orientación
      for (const k of ["areaTotal", "areaCovered", "areaSemiCovered", "areaUncovered", "orientation", "price"] as const) expect(u[k].provenance).toBe("pendiente");
      expect(u.priceAuthorized).toBe(false);
    }
  });
  it("convierte niveles a rutas y de vuelta", () => {
    expect(levelSlug(0)).toBe("pb");
    expect(levelSlug(7)).toBe("07");
    expect(levelFromSlug("07")).toBe(7);
    expect(levelFromSlug("pb")).toBe(0);
    expect(levelFromSlug("7")).toBeNaN();
  });
});

describe("modelo conceptual", () => {
  it("cada puerta y vidrio está sobre una línea de muro de la tipología", () => {
    for (const t of [typologyA, typologyC]) {
      const walls = typologyWalls(t, { subtractDoors: false, subtractGlazing: false });
      for (const span of [...t.doors, ...t.glazing]) {
        const host = walls.some((w) => w.axis === span.axis && Math.abs(w.at - span.at) < 1e-3 && w.from <= span.from + 1e-3 && w.to >= span.to - 1e-3);
        expect(host, `${t.id} ${span.axis}@${span.at} ${span.from}-${span.to}`).toBe(true);
      }
    }
  });
  it("los muebles quedan dentro de la unidad o su balcón", () => {
    for (const t of [typologyA, typologyC])
      for (const f of t.furniture) {
        expect(f.x).toBeGreaterThanOrEqual(0);
        expect(f.x).toBeLessThanOrEqual(t.width);
        expect(f.y).toBeGreaterThanOrEqual(-1.7);
        expect(f.y).toBeLessThanOrEqual(t.depth);
      }
  });
});

describe("idioma", () => {
  it("negocia por Accept-Language con pesos", () => {
    expect(negotiateLocale("pt-BR,pt;q=0.9,en;q=0.8")).toBe("pt");
    expect(negotiateLocale("fr-FR,en;q=0.5")).toBe("en");
    expect(negotiateLocale("de")).toBe("es");
    expect(negotiateLocale(null)).toBe("es");
  });
});
