import { describe, expect, it } from "vitest";
import { confirmed, emptyMedia, pending, type Unit } from "../src/data/types";
import { countByTypology, filterOptions, filterUnits, filtersFromSearch, filtersToSearch, publishableUnits } from "../src/data/units";
import { illustrativeUnits } from "../src/content/messuti-one";
import { negotiateLocale } from "../src/i18n/config";

const S = "test";
const unit = (code: string, levelId: string, typology: string | null, status: "disponible" | "vendida" | null, provenance: "confirmado" | "ilustrativo" = "confirmado"): Unit => ({
  code,
  levelId,
  provenance,
  typology: typology ? confirmed(typology, S) : pending(),
  bedrooms: pending(),
  bathrooms: pending(),
  areaTotal: pending(),
  areaCovered: pending(),
  areaSemiCovered: pending(),
  areaUncovered: pending(),
  orientation: pending(),
  status: status ? confirmed(status, S) : pending(),
  price: pending(),
  priceAuthorized: false,
  media: emptyMedia(),
});

const units = [
  unit("101", "p1", "2D", "disponible"),
  unit("102", "p1", "3D", "vendida"),
  unit("201", "p2", "2D", "disponible"),
  unit("202", "p2", null, null),
  unit("X", "p2", "2D", "disponible", "ilustrativo"),
];

describe("unidades", () => {
  it("excluye las ilustrativas de todo listado", () => {
    expect(publishableUnits(units).map((u) => u.code)).toEqual(["101", "102", "201", "202"]);
    expect(publishableUnits(illustrativeUnits)).toHaveLength(0);
  });
  it("filtra por nivel, tipología y estado combinados", () => {
    expect(filterUnits(units, { levels: ["p2"], typologies: [], statuses: [] }).map((u) => u.code)).toEqual(["201", "202"]);
    expect(filterUnits(units, { levels: [], typologies: ["2D"], statuses: ["disponible"] }).map((u) => u.code)).toEqual(["101", "201"]);
  });
  it("no usa datos pendientes en filtros ni contadores", () => {
    expect(filterUnits(units, { levels: [], typologies: [], statuses: ["disponible"] }).map((u) => u.code)).not.toContain("202");
    expect(countByTypology(units)).toEqual([
      { typology: "2D", count: 2 },
      { typology: "3D", count: 1 },
    ]);
  });
  it("deriva las opciones de filtro de los datos", () => {
    expect(filterOptions(units)).toEqual({ levels: ["p1", "p2"], typologies: ["2D", "3D"], statuses: ["disponible", "vendida"] });
  });
  it("serializa los filtros en la URL ida y vuelta", () => {
    const f = { levels: ["p1", "p2"], typologies: ["2D"], statuses: ["disponible" as const] };
    const q = filtersToSearch(f);
    expect(filtersFromSearch(Object.fromEntries(new URLSearchParams(q.slice(1))))).toEqual(f);
    expect(filtersFromSearch({ estado: "inventado" }).statuses).toEqual([]);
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
