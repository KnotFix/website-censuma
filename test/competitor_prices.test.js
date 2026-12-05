import { describe, expect, it } from "vitest";

import { COMPETITORS, COMPETITORS_CHECKED_ON, competitor_year_cents } from "@/lib/competitor_prices";

const dollars = (id, people) =>
  competitor_year_cents(COMPETITORS.find((competitor) => competitor.id === id), people) / 100;

describe("competitor_year_cents", () => {
  it("multiplica el precio mensual por personas y doce meses", () => {
    expect(dollars("viva_glint", 1000)).toBe(24000);
    expect(dollars("lattice", 1000)).toBe(48000);
    expect(dollars("15five", 500)).toBe(24000);
  });

  it("respeta el minimo de cada uno", () => {
    expect(dollars("viva_glint", 10)).toBe(1200);
    expect(dollars("lattice", 40)).toBe(4000);
    expect(dollars("15five", 10)).toBe(480);
  });

  it("todos llevan fuente https y la fecha es una fecha", () => {
    for (const competitor of COMPETITORS) expect(competitor.url).toMatch(/^https:\/\//);
    expect(Number.isNaN(Date.parse(COMPETITORS_CHECKED_ON))).toBe(false);
  });
});
