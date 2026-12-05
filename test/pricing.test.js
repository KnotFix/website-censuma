import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { classify_link } from "@/lib/analytics";
import { fill, format_number, signup_url_for } from "@/lib/pricing";
import { site_config } from "@/lib/site_config";

/**
 * Las ayudas de texto de la pagina de precios. El precio en si se prueba en
 * `study_price.test.js`; lo que se vigila aca es lo que falla en silencio: una
 * plantilla que se come una llave, o un boton de alta que deja de contar como
 * alta en la medicion.
 */

describe("fill y format_number", () => {
  it("deja intacta una llave que no se paso", () => {
    expect(fill("{a} y {b}", { a: 1 })).toBe("1 y {b}");
  });

  it("separa los miles igual en los dos idiomas", () => {
    expect(format_number(2500, "es")).toBe("2,500");
    expect(format_number(2500, "en")).toBe("2,500");
  });
});

describe("signup_url_for", () => {
  it("el boton de alta cuenta como alta en la medicion, sin plan", () => {
    for (const lang of ["es", "en"]) {
      const kind = classify_link(signup_url_for(lang, null), site_config.app_url);
      expect(kind.is_sign_up, lang).toBe(true);
      expect(kind.plan).toBeNull();
    }
  });
});

describe("sitemap", () => {
  it("lista la pagina de precios en los dos idiomas", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain(`${site_config.domain}/es/pricing`);
    expect(urls).toContain(`${site_config.domain}/en/pricing`);
  });
});
