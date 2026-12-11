import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { typologies, unitSlots, conceptUnits } from "../src/concept/model";
import type { TypologyId } from "../src/data/types";
import { catalog } from "../src/content/messuti-one";
import { ROOMS, T, flashOpacity, panelOpacity, roomFade, roomSpan } from "../src/showroom/story/timeline";
import { galleryKeys, stillSrc, tourThumb } from "../src/showroom/media";
import es from "../src/i18n/dictionaries/es";
import en from "../src/i18n/dictionaries/en";
import pt from "../src/i18n/dictionaries/pt";

const inside = (x: number, y: number, r: { x0: number; y0: number; x1: number; y1: number }) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;

describe("modelo conceptual", () => {
  it("cada punto del recorrido está en su ambiente o en la circulación abierta a él, nunca en un muro", () => {
    for (const typ of Object.values(typologies)) {
      for (const p of typ.tour) {
        const rooms = typ.rooms.filter((r) => r.name === p.room);
        expect(rooms.length, `${typ.id}/${p.id}`).toBeGreaterThan(0);
        const host = typ.rooms.find((r) => inside(p.x, p.y, r.rect));
        expect(host, `${typ.id}/${p.id} no está dentro de ningún ambiente`).toBeDefined();
        expect(host!.name === p.room || host!.kind === "hall", `${typ.id}/${p.id} está en ${host!.id}`).toBe(true);
      }
    }
  });

  it("las unidades conceptuales cubren cada posición de cada nivel una sola vez", () => {
    const codes = new Set(conceptUnits.map((u) => u.code));
    expect(codes.size).toBe(conceptUnits.length);
    const levels = new Set(conceptUnits.map((u) => u.level));
    expect(conceptUnits.length).toBe(levels.size * unitSlots.length);
  });
});

describe("catálogo: nada inventado", () => {
  it("superficies, orientación y precio quedan pendientes; el precio no está autorizado", () => {
    for (const u of catalog().units) {
      for (const k of ["areaTotal", "areaCovered", "areaSemiCovered", "areaUncovered", "orientation", "price"] as const) {
        expect(u[k].provenance, `${u.code}.${k}`).toBe("pendiente");
        expect(u[k].value).toBeNull();
      }
      expect(u.priceAuthorized).toBe(false);
    }
  });

  it("ningún estado comercial se presenta como confirmado mientras sea demostrativo", () => {
    for (const u of catalog().units) expect(["demo", "pendiente"]).toContain(u.status.provenance);
  });
});

describe("guion del relato", () => {
  it("los tramos están ordenados y dentro de 0..1", () => {
    const order: (readonly [number, number])[] = [T.hero, T.approach, T.maquette, T.materials, T.descent, T.rooms, T.end];
    order.forEach(([a, b], i) => {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThanOrEqual(1);
      expect(a).toBeLessThan(b);
      if (i > 0) expect(a).toBeGreaterThanOrEqual(order[i - 1]![1] - 1e-9);
    });
    expect(T.switchAt).toBeGreaterThan(T.flash[0]);
    expect(T.switchAt).toBeLessThan(T.flash[1]);
  });

  it("el destello es pleno en el cambio de escena y nulo fuera de su tramo", () => {
    expect(flashOpacity(T.switchAt)).toBeCloseTo(1);
    expect(flashOpacity(T.flash[0] - 0.01)).toBe(0);
    expect(flashOpacity(T.flash[1] + 0.01)).toBe(0);
  });

  it("los ambientes se suceden sin huecos y el fundido cubre cada salto", () => {
    for (let i = 1; i < ROOMS.length; i++) {
      expect(roomSpan(i)[0]).toBeCloseTo(roomSpan(i - 1)[1]);
      expect(roomFade(roomSpan(i)[0] + 1e-6)).toBeGreaterThan(0.95);
    }
    expect(roomFade(roomSpan(0)[0] + 0.001)).toBe(0);
    expect(panelOpacity(0.5, [0.4, 0.6])).toBe(1);
    expect(panelOpacity(0.7, [0.4, 0.6])).toBe(0);
  });
});

describe("medios", () => {
  it("cada imagen fija y miniatura referenciada existe en public/", () => {
    const pub = (src: string) => path.join(__dirname, "..", "public", src);
    for (const typ of ["A", "C"] as TypologyId[]) {
      for (const k of galleryKeys(typ)) expect(existsSync(pub(stillSrc(typ, k))), stillSrc(typ, k)).toBe(true);
      for (const p of typologies[typ].tour) expect(existsSync(pub(tourThumb(typ, p.id))), tourThumb(typ, p.id)).toBe(true);
    }
    for (const f of ["story-hero", "story-hero-portrait", "tower-day", "tower-dusk", "tower-night"]) expect(existsSync(pub(`/renders/${f}.webp`)), f).toBe(true);
  });
});

describe("traducciones", () => {
  const keys = (o: unknown, pre = ""): string[] =>
    o && typeof o === "object" && !Array.isArray(o)
      ? Object.entries(o).flatMap(([k, v]) => keys(v, pre ? `${pre}.${k}` : k))
      : Array.isArray(o)
        ? [`${pre}[${o.length}]`]
        : [pre];

  it("inglés y portugués tienen exactamente las mismas claves que español", () => {
    const base = keys(es).sort();
    expect(keys(en).sort()).toEqual(base);
    expect(keys(pt).sort()).toEqual(base);
  });

  it("no quedan textos vacíos", () => {
    const empty = (o: unknown, pre = ""): string[] =>
      typeof o === "string" ? (o.trim() ? [] : [pre]) : o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) => empty(v, `${pre}.${k}`)) : [];
    expect([...empty(es), ...empty(en), ...empty(pt)]).toEqual([]);
  });
});
