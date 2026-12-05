import { describe, expect, it } from "vitest";

import en from "@/content/en";
import es from "@/content/es";
import { format_exact_price } from "@/lib/pricing";
import { COMPARED_SIZES } from "@/lib/competitor_prices";
import { STUDY_MAX_CENTS, STUDY_MAX_PEOPLE, STUDY_TIERS, clamp_people, study_breakdown, study_price } from "@/lib/study_price";

const dollars = (people) => study_price(people).total_cents / 100;

describe("study_price", () => {
  it("cobra el piso hasta 50 personas", () => {
    for (const people of [1, 30, 49, 50]) expect(dollars(people)).toBe(1000);
  });

  it("cada persona paga la tarifa de su tramo", () => {
    expect(dollars(51)).toBe(1015);
    expect(dollars(100)).toBe(1750);
    expect(dollars(250)).toBe(4000);
    expect(dollars(251)).toBe(4010);
    expect(dollars(500)).toBe(6500);
    expect(dollars(1000)).toBe(11500);
    expect(dollars(1001)).toBe(11505);
    expect(dollars(2000)).toBe(16500);
  });

  it("llega al precio maximo, $19.000, en 2.500 personas", () => {
    expect(STUDY_MAX_PEOPLE).toBe(2500);
    expect(STUDY_MAX_CENTS).toBe(1_900_000);
    expect(study_price(2499).is_max).toBe(false);
    expect(study_price(2500)).toMatchObject({ total_cents: STUDY_MAX_CENTS, is_max: true });
  });

  it("con mas de 2.500 es a la medida: sin importe y sin desglose", () => {
    for (const people of [STUDY_MAX_PEOPLE + 1, 100000, 5000000]) {
      expect(study_price(people)).toMatchObject({ total_cents: null, per_person_cents: null, is_custom: true });
      expect(study_breakdown(people).every((row) => row.people === 0 && row.cents === 0)).toBe(true);
    }
    expect(study_price(STUDY_MAX_PEOPLE).is_custom).toBe(false);
  });

  it("los tamaños de la comparacion tienen todos precio publicado", () => {
    for (const people of COMPARED_SIZES) expect(study_price(people).is_custom).toBe(false);
  });

  it("cada persona despues de la 50 suma algo", () => {
    for (let people = 51; people <= STUDY_MAX_PEOPLE; people += 1) {
      expect(dollars(people)).toBeGreaterThan(dollars(people - 1));
    }
  });

  it("los tramos no dejan huecos ni se pisan", () => {
    STUDY_TIERS.slice(1).forEach((tier, index) => expect(tier.from).toBe(STUDY_TIERS[index].to + 1));
  });

  it("el desglose suma el total, y cada persona cae en un solo tramo", () => {
    for (const people of [1, 50, 51, 250, 251, 1000, 1001, 2000, 2500]) {
      const rows = study_breakdown(people);
      expect(rows.reduce((sum, row) => sum + row.cents, 0)).toBe(study_price(people).total_cents);
      expect(rows.reduce((sum, row) => sum + row.people, 0)).toBe(people);
    }
  });

  it("lo que no es una cantidad cae a una persona", () => {
    for (const value of ["", "abc", 0, -5, null, undefined, NaN]) expect(clamp_people(value)).toBe(1);
    expect(clamp_people("250.9")).toBe(250);
  });

  it("un importe muestra centavos solo cuando los hay", () => {
    expect(format_exact_price(123, "es")).toBe("$1.23");
    expect(format_exact_price(study_price(2500).total_cents, "es")).toBe("$19,000");
  });

  it("las plantillas del desglose llevan la tarifa en los dos idiomas", () => {
    for (const dict of [es, en]) {
      for (const key of ["rate_flat", "rate_each"]) expect(dict.study_price[key]).toContain("{rate}");
    }
  });
});
