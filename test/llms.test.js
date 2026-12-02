import { describe, expect, it } from "vitest";

import en from "@/content/en";
import es from "@/content/es";
import { llms_full_txt, llms_txt, mdx_to_markdown } from "@/lib/llms";
import { pricing_cards } from "@/lib/pricing";

const PLANS = [
  {
    codigo: "starter",
    name: "Starter",
    orden: 1,
    contratable: true,
    precio_anual_centavos: 250000,
    moneda: "USD",
    max_estudios_por_periodo: 1,
    max_empleados_activos: 100,
  },
];
const dicts = { es, en };

describe("llms.txt", () => {
  it("lleva los planes con su precio, las funciones y el FAQ en los dos idiomas", () => {
    const cards = { es: pricing_cards(PLANS, es, "es"), en: pricing_cards(PLANS, en, "en") };
    const text = llms_txt({ dicts, descriptions: {}, cards });
    expect(text).toContain("### Starter");
    expect(text).toContain("$2,500");
    for (const dict of [es, en]) {
      expect(text).toContain(`- ${dict.pricing_action_plans}`);
      for (const group of dict.included_groups) {
        for (const item of group.items) expect(text).toContain(`**${item.title}.**`);
      }
      for (const item of dict.faq_items) expect(text).toContain(item.question);
    }
    expect(text).not.toMatch(/undefined|\[object/);
  });

  it("sin catalogo deja el enlace y ningun monto", () => {
    const text = llms_txt({ dicts, descriptions: {} });
    expect(text).toContain("/es/pricing");
    expect(text).not.toMatch(/\$\d/);
  });
});

describe("llms-full", () => {
  it("convierte el mdx: sin meta, con el alt de la captura y enlaces absolutos", () => {
    const text = mdx_to_markdown(
      'export const meta = {\r\n  title: "X",\r\n};\r\n\r\nHola [doc](/es/docs/roles).\r\n\r\n<Shot\r\n  src="a.png"\r\n  alt="Se ve esto"\r\n/>\r\n',
    );
    expect(text).toBe("Hola [doc](https://censuma.com/es/docs/roles).\n\n_Se ve esto_");
  });

  it("cada pagina lleva su titulo y su direccion", () => {
    const text = llms_full_txt({
      lang: "es",
      dict: es,
      docs: [{ title: "Roles", slug: "roles", group: "Cuenta", source: "Texto." }],
    });
    expect(text).toContain("# Roles\n\nCuenta · https://censuma.com/es/docs/roles\n\nTexto.");
  });
});

describe("las tarjetas, el eNPS y los planes de accion", () => {
  it("los nombra en todo plan menos en la prueba, que no lanza estudios", () => {
    const plans = [
      ...PLANS,
      { codigo: "custom", name: "Custom", orden: 2, contratable: false },
    ];
    for (const [lang, dict] of [["es", es], ["en", en]]) {
      for (const card of pricing_cards(plans, dict, lang)) {
        for (const line of [dict.pricing_enps, dict.pricing_action_plans]) {
          expect(card.features.includes(line), `${card.id}: ${line}`).toBe(card.id !== "trial");
        }
      }
    }
  });
});
