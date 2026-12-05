import { describe, expect, it } from "vitest";

import en from "@/content/en";
import es from "@/content/es";
import { llms_full_txt, llms_txt, mdx_to_markdown, pricing_lines } from "@/lib/llms";

const dicts = { es, en };

/** Lo que no puede volver a aparecer: el modelo de planes retirado el 2026-12-05. */
const OLD_PLANS = /(Starter|Profesional|Professional|Corporativo|Corporate)/;
const OLD_TRIAL = /30 d[ií]as|30 days|30-day|prueba gratis|free trial|excedente|overage/i;

describe("llms.txt", () => {
  it("lleva el precio por nómina, las funciones y el FAQ en los dos idiomas", () => {
    const text = llms_txt({ dicts, descriptions: {} });
    for (const dict of [es, en]) {
      expect(text).toContain(dict.study_price.meta_title);
      expect(text).toContain(dict.study_price.llms.free_account);
      for (const condition of dict.study_price.conditions) expect(text).toContain(condition);
      for (const group of dict.included_groups) {
        for (const item of group.items) expect(text).toContain(`**${item.title}.**`);
      }
      for (const item of dict.faq_items) expect(text).toContain(item.question);
    }
    expect(text).not.toMatch(/undefined|\[object|\{\w+\}/);
  });

  it("no nombra los planes ni la prueba del modelo anterior", () => {
    const texts = [
      llms_txt({ dicts, descriptions: {} }),
      llms_full_txt({ lang: "es", dict: es, docs: [] }),
      llms_full_txt({ lang: "en", dict: en, docs: [] }),
    ];
    for (const text of texts) {
      expect(text).not.toMatch(OLD_PLANS);
      expect(text).not.toMatch(OLD_TRIAL);
    }
  });
});

describe("el precio en Markdown", () => {
  it("da los tramos, el tramo a la medida y los ejemplos con su total", () => {
    const es_text = pricing_lines(es, "es").join("\n");
    expect(es_text).toContain("| 1 a 50 | $1,000 fijos |");
    expect(es_text).toContain("| 51 a 250 | $15 por persona |");
    expect(es_text).toContain("| 1,001 a 2,500 | $5 por persona |");
    expect(es_text).toContain("| Más de 2,500 | A la medida |");
    expect(es_text).toContain("- 100 personas: $1,750 al año");
    expect(es_text).toContain("- 2,500 personas: $19,000 al año");

    const en_text = pricing_lines(en, "en").join("\n");
    expect(en_text).toContain("| 251 to 1,000 | $10 per person |");
    expect(en_text).toContain("- 1,000 people: $11,500 per year");
    expect(en_text).toContain("- 250 people: $4,000 per year");
  });
});

describe("llms-full", () => {
  it("convierte el mdx: sin meta, con el alt de la captura y enlaces absolutos", () => {
    const text = mdx_to_markdown(
      'export const meta = {\r\n  title: "X",\r\n};\r\n\r\nHola [doc](/es/docs/roles).\r\n\r\n<Shot\r\n  src="a.png"\r\n  alt="Se ve esto"\r\n/>\r\n',
    );
    expect(text).toBe("Hola [doc](https://censuma.com/es/docs/roles).\n\n_Se ve esto_");
  });

  it("cada pagina lleva su titulo y su direccion, despues del precio", () => {
    const text = llms_full_txt({
      lang: "es",
      dict: es,
      docs: [{ title: "Roles", slug: "roles", group: "Cuenta", source: "Texto." }],
    });
    expect(text).toContain("# Roles\n\nCuenta · https://censuma.com/es/docs/roles\n\nTexto.");
    expect(text.indexOf("$19,000")).toBeLessThan(text.indexOf("# Roles"));
  });
});
